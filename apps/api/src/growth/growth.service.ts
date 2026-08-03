import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SubscriptionEntity } from "../billing/entities/subscription.entity";
import { SubscriptionStatus } from "../billing/enums/subscription-status.enum";
import { UpdateDigestPreferenceDto } from "./dto/update-digest-preference.dto";
import { ReferralCodeEntity } from "./entities/referral-code.entity";
import { ReferralVisitEntity } from "./entities/referral-visit.entity";

@Injectable()
export class GrowthService {
  constructor(
    @InjectRepository(SubscriptionEntity)
    private readonly subscriptionRepository: Repository<SubscriptionEntity>,
    @InjectRepository(ReferralCodeEntity)
    private readonly referralCodeRepository: Repository<ReferralCodeEntity>,
    @InjectRepository(ReferralVisitEntity)
    private readonly referralVisitRepository: Repository<ReferralVisitEntity>
  ) {}

  async getMembershipHub(txRef: string) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { txRef }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription ${txRef} not found.`);
    }

    const referralCode = await this.referralCodeRepository.findOne({
      where: { subscriptionId: subscription.id }
    });

    return {
      subscription: {
        txRef: subscription.txRef,
        status: subscription.status,
        readerEmail: subscription.readerEmail,
        readerName: `${subscription.readerFirstName}${subscription.readerLastName ? ` ${subscription.readerLastName}` : ""}`,
        startsAt: subscription.startsAt,
        expiresAt: subscription.expiresAt,
        digestOptIn: subscription.digestOptIn,
        digestFrequency: subscription.digestFrequency
      },
      referral: referralCode
        ? {
            code: referralCode.code,
            clicks: referralCode.clicks,
            conversions: referralCode.conversions,
            creditBalanceEtb: referralCode.creditBalanceEtb
          }
        : null
    };
  }

  async updateDigestPreference(txRef: string, dto: UpdateDigestPreferenceDto) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { txRef }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription ${txRef} not found.`);
    }

    subscription.digestOptIn = dto.digestOptIn;
    subscription.digestFrequency = dto.digestFrequency;
    return this.subscriptionRepository.save(subscription);
  }

  async ensureReferralCode(txRef: string) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { txRef }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription ${txRef} not found.`);
    }

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new NotFoundException("Only active subscribers can generate referral codes.");
    }

    const existing = await this.referralCodeRepository.findOne({
      where: { subscriptionId: subscription.id }
    });

    if (existing) {
      return existing;
    }

    const code = this.buildCode(subscription.readerFirstName);
    return this.referralCodeRepository.save(
      this.referralCodeRepository.create({
        subscriptionId: subscription.id,
        code
      })
    );
  }

  async registerReferralVisit(code: string, referredEmail?: string) {
    const referralCode = await this.referralCodeRepository.findOne({
      where: { code }
    });

    if (!referralCode) {
      throw new NotFoundException(`Referral code ${code} not found.`);
    }

    referralCode.clicks += 1;
    await this.referralCodeRepository.save(referralCode);

    await this.referralVisitRepository.save(
      this.referralVisitRepository.create({
        referralCodeId: referralCode.id,
        referredEmail: referredEmail?.toLowerCase() ?? null,
        status: "visited"
      })
    );

    return {
      code: referralCode.code,
      clicks: referralCode.clicks,
      conversions: referralCode.conversions
    };
  }

  async applyReferralConversionForSubscription(subscription: SubscriptionEntity) {
    if (!subscription.referredByCode) {
      return;
    }

    const referralCode = await this.referralCodeRepository.findOne({
      where: { code: subscription.referredByCode }
    });

    if (!referralCode) {
      return;
    }

    const alreadyConverted = await this.referralVisitRepository.findOne({
      where: {
        referralCodeId: referralCode.id,
        convertedSubscriptionTxRef: subscription.txRef
      }
    });

    if (alreadyConverted) {
      return;
    }

    referralCode.conversions += 1;
    referralCode.creditBalanceEtb = (
      Number(referralCode.creditBalanceEtb) + 50
    ).toFixed(2);
    await this.referralCodeRepository.save(referralCode);

    const matchingVisit = await this.referralVisitRepository.findOne({
      where: {
        referralCodeId: referralCode.id,
        referredEmail: subscription.readerEmail
      },
      order: {
        createdAt: "DESC"
      }
    });

    if (matchingVisit) {
      matchingVisit.status = "converted";
      matchingVisit.convertedSubscriptionTxRef = subscription.txRef;
      await this.referralVisitRepository.save(matchingVisit);
      return;
    }

    await this.referralVisitRepository.save(
      this.referralVisitRepository.create({
        referralCodeId: referralCode.id,
        referredEmail: subscription.readerEmail,
        status: "converted",
        convertedSubscriptionTxRef: subscription.txRef
      })
    );
  }

  private buildCode(firstName: string) {
    const prefix = firstName.replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase() || "KUM";
    return `${prefix}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  }
}
