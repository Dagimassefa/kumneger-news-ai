import { createHmac, timingSafeEqual } from "node:crypto";
import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { hashPassword } from "../auth/utils/password.util";
import { EditorialRole } from "../cms/enums/editorial-role.enum";
import { GrowthService } from "../growth/growth.service";
import { ReaderAccountEntity } from "../reader/entities/reader-account.entity";
import type { ChapaInitializeResponse, ChapaVerifyResponse } from "./chapa.types";
import { CreateCheckoutSessionDto } from "./dto/create-checkout-session.dto";
import { ManualOverrideSubscriptionDto } from "./dto/manual-override-subscription.dto";
import { PaymentStatus } from "./enums/payment-status.enum";
import { SubscriptionPlanInterval } from "./enums/subscription-plan-interval.enum";
import { SubscriptionStatus } from "./enums/subscription-status.enum";
import { PaymentTransactionEntity } from "./entities/payment-transaction.entity";
import { SubscriptionPlanEntity } from "./entities/subscription-plan.entity";
import { SubscriptionEntity } from "./entities/subscription.entity";

const defaultPlans = [
  {
    code: "digital-monthly",
    name: "Digital Monthly",
    interval: SubscriptionPlanInterval.MONTHLY,
    price: "299.00",
    currency: "ETB",
    features: [
      "Unlimited premium stories",
      "Subscriber-only analysis",
      "Reader membership support"
    ]
  },
  {
    code: "digital-annual",
    name: "Digital Annual",
    interval: SubscriptionPlanInterval.ANNUAL,
    price: "2990.00",
    currency: "ETB",
    features: [
      "Unlimited premium stories",
      "Annual savings versus monthly",
      "Priority community updates"
    ]
  }
];

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(SubscriptionPlanEntity)
    private readonly planRepository: Repository<SubscriptionPlanEntity>,
    @InjectRepository(SubscriptionEntity)
    private readonly subscriptionRepository: Repository<SubscriptionEntity>,
    @InjectRepository(PaymentTransactionEntity)
    private readonly paymentRepository: Repository<PaymentTransactionEntity>,
    @InjectRepository(ReaderAccountEntity)
    private readonly readerAccountRepository: Repository<ReaderAccountEntity>,
    private readonly configService: ConfigService,
    private readonly growthService: GrowthService
  ) {}

  async listPlans() {
    await this.ensureDefaultPlans();
    return this.planRepository.find({
      where: { isActive: true },
      order: { price: "ASC" }
    });
  }

  async createCheckoutSession(dto: CreateCheckoutSessionDto) {
    await this.ensureDefaultPlans();
    const plan = await this.planRepository.findOne({
      where: { code: dto.planCode, isActive: true }
    });

    if (!plan) {
      throw new NotFoundException(`Subscription plan ${dto.planCode} not found.`);
    }

    const txRef = this.buildTxRef(plan.code);
    const subscription = await this.subscriptionRepository.save(
      this.subscriptionRepository.create({
        planId: plan.id,
        readerEmail: dto.email.toLowerCase(),
        readerFirstName: dto.firstName,
        readerLastName: dto.lastName ?? null,
        readerPhone: dto.phoneNumber ?? null,
        readerPasswordHash: hashPassword(dto.password),
        status: SubscriptionStatus.PENDING,
        txRef,
        referredByCode: dto.referralCode?.trim().toUpperCase() ?? null
      })
    );

    const returnUrl = this.buildReturnUrl(txRef);
    const initializePayload = {
      amount: plan.price,
      currency: plan.currency,
      email: subscription.readerEmail,
      first_name: subscription.readerFirstName,
      last_name: subscription.readerLastName ?? "",
      phone_number: subscription.readerPhone ?? undefined,
      tx_ref: txRef,
      callback_url: this.configService.getOrThrow<string>("CHAPA_CALLBACK_URL"),
      return_url: returnUrl,
      customization: {
        title: "Kumneger Media",
        description: `${plan.name} subscription`
      },
      meta: {
        payment_reason: `Kumneger Media subscription (${plan.interval})`,
        hide_receipt: false
      }
    };

    const initializeResponse = await fetch(
      `${this.getChapaBaseUrl()}/v1/transaction/initialize`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.configService.getOrThrow<string>("CHAPA_SECRET_KEY")}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(initializePayload)
      }
    );

    const initializeJson =
      (await initializeResponse.json().catch(() => null)) as ChapaInitializeResponse | null;

    if (!initializeResponse.ok || !initializeJson?.data?.checkout_url) {
      throw new BadRequestException(
        initializeJson?.message ?? "Unable to initialize Chapa checkout."
      );
    }

    await this.paymentRepository.save(
      this.paymentRepository.create({
        subscriptionId: subscription.id,
        txRef,
        amount: plan.price,
        currency: plan.currency,
        status: PaymentStatus.INITIALIZED,
        checkoutUrl: initializeJson.data.checkout_url,
        rawInitializeResponse: initializeJson as unknown as Record<string, unknown>
      })
    );

    return {
      txRef,
      checkoutUrl: initializeJson.data.checkout_url,
      plan: {
        code: plan.code,
        name: plan.name,
        interval: plan.interval,
        price: plan.price,
        currency: plan.currency
      }
    };
  }

  async verifyTransaction(txRef: string) {
    const payment = await this.paymentRepository.findOne({
      where: { txRef }
    });

    if (!payment) {
      throw new NotFoundException(`Payment transaction ${txRef} not found.`);
    }

    const verifyResponse = await this.verifyWithChapa(txRef);
    await this.applyVerificationResult(payment, verifyResponse);

    return this.getTransactionSummary(txRef);
  }

  async handleChapaCallback(txRef: string | undefined) {
    if (!txRef) {
      throw new BadRequestException("Missing tx_ref callback parameter.");
    }

    return this.verifyTransaction(txRef);
  }

  async handleWebhook(
    payload: Record<string, unknown>,
    signatureHeaders: {
      chapaSignature?: string;
      xChapaSignature?: string;
    }
  ) {
    const secret = this.configService.get<string>("CHAPA_WEBHOOK_SECRET");

    if (!secret) {
      throw new BadRequestException("CHAPA_WEBHOOK_SECRET is not configured.");
    }

    if (!this.isValidWebhookSignature(payload, signatureHeaders, secret)) {
      throw new BadRequestException("Webhook signature is invalid.");
    }

    const txRef = typeof payload.tx_ref === "string" ? payload.tx_ref : null;
    if (!txRef) {
      return { received: true, skipped: true };
    }

    const payment = await this.paymentRepository.findOne({ where: { txRef } });
    if (!payment) {
      return { received: true, skipped: true };
    }

    const verifyResponse = await this.verifyWithChapa(txRef);
    await this.paymentRepository.save(
      this.paymentRepository.merge(payment, {
        rawWebhookEvent: payload
      })
    );
    await this.applyVerificationResult(payment, verifyResponse);

    return { received: true };
  }

  async getTransactionSummary(txRef: string) {
    const payment = await this.paymentRepository.findOne({
      where: { txRef }
    });

    if (!payment) {
      throw new NotFoundException(`Payment transaction ${txRef} not found.`);
    }

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: payment.subscriptionId }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription for ${txRef} not found.`);
    }

    return {
      txRef: payment.txRef,
      paymentStatus: payment.status,
      checkoutUrl: payment.checkoutUrl,
      chapaReference: payment.chapaReference,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        readerEmail: subscription.readerEmail,
        startsAt: subscription.startsAt,
        expiresAt: subscription.expiresAt,
        nextBillingAt: subscription.nextBillingAt,
        plan: subscription.plan
      }
    };
  }

  async listSubscriptions() {
    const subscriptions = await this.subscriptionRepository.find({
      order: { updatedAt: "DESC" }
    });

    return subscriptions.map((subscription) => this.serializeSubscription(subscription));
  }

  async getSubscriptionDetail(subscriptionId: string) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id: subscriptionId }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription ${subscriptionId} not found.`);
    }

    const transactions = await this.paymentRepository.find({
      where: { subscriptionId },
      order: { createdAt: "DESC" }
    });

    return {
      subscription: this.serializeSubscription(subscription),
      transactions: transactions.map((transaction) => ({
        id: transaction.id,
        txRef: transaction.txRef,
        chapaReference: transaction.chapaReference,
        amount: transaction.amount,
        currency: transaction.currency,
        status: transaction.status,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt
      }))
    };
  }

  async manualOverrideSubscription(
    subscriptionId: string,
    dto: ManualOverrideSubscriptionDto,
    user: AuthenticatedUser
  ) {
    if (![EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN].includes(user.role)) {
      throw new BadRequestException("Only managing editors or admins can override subscriptions.");
    }

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: subscriptionId }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription ${subscriptionId} not found.`);
    }

    const now = new Date();
    const isActive = dto.status === SubscriptionStatus.ACTIVE;
    const intervalMonths =
      subscription.plan.interval === SubscriptionPlanInterval.ANNUAL ? 12 : 1;

    subscription.status = dto.status;
    subscription.notes = dto.notes ?? `Manually updated by ${user.displayName}`;
    subscription.startsAt = isActive ? subscription.startsAt ?? now : subscription.startsAt;
    subscription.expiresAt = isActive
      ? this.addMonths(subscription.startsAt ?? now, intervalMonths)
      : subscription.expiresAt;
    subscription.nextBillingAt = subscription.expiresAt;

    const savedSubscription = await this.subscriptionRepository.save(subscription);

    if (isActive) {
      await this.ensureReaderAccount(savedSubscription);
    }

    return this.serializeSubscription(savedSubscription);
  }

  private serializeSubscription(subscription: SubscriptionEntity) {
    const { readerPasswordHash, ...safeSubscription } = subscription;
    return safeSubscription;
  }

  private async ensureReaderAccount(subscription: SubscriptionEntity) {
    if (!subscription.readerPasswordHash) {
      return;
    }

    const existing = await this.readerAccountRepository.findOne({
      where: { email: subscription.readerEmail }
    });

    if (existing) {
      return;
    }

    const displayName =
      [subscription.readerFirstName, subscription.readerLastName].filter(Boolean).join(" ") ||
      subscription.readerEmail;

    await this.readerAccountRepository.save(
      this.readerAccountRepository.create({
        email: subscription.readerEmail,
        displayName,
        passwordHash: subscription.readerPasswordHash
      })
    );
  }

  private async verifyWithChapa(txRef: string) {
    const response = await fetch(
      `${this.getChapaBaseUrl()}/v1/transaction/verify/${encodeURIComponent(txRef)}`,
      {
        headers: {
          Authorization: `Bearer ${this.configService.getOrThrow<string>("CHAPA_SECRET_KEY")}`
        }
      }
    );

    const verifyJson =
      (await response.json().catch(() => null)) as ChapaVerifyResponse | null;

    if (!response.ok || !verifyJson) {
      throw new BadRequestException("Unable to verify Chapa transaction.");
    }

    return verifyJson;
  }

  private async applyVerificationResult(
    payment: PaymentTransactionEntity,
    verifyResponse: ChapaVerifyResponse
  ) {
    const paymentData = verifyResponse.data ?? {};
    const chapaStatus = String(paymentData.status ?? "").toLowerCase();
    const chapaReference =
      typeof paymentData.reference === "string" ? paymentData.reference : null;
    const verifiedTxRef = typeof paymentData.tx_ref === "string" ? paymentData.tx_ref : null;
    const verifiedAmount = typeof paymentData.amount === "string" ? paymentData.amount : null;
    const verifiedCurrency =
      typeof paymentData.currency === "string" ? paymentData.currency.toUpperCase() : null;

    if (verifiedTxRef && verifiedTxRef !== payment.txRef) {
      throw new BadRequestException("Verified Chapa transaction reference did not match.");
    }

    if (verifiedAmount && Number(verifiedAmount) !== Number(payment.amount)) {
      throw new BadRequestException("Verified Chapa amount did not match the payment record.");
    }

    if (verifiedCurrency && verifiedCurrency !== payment.currency.toUpperCase()) {
      throw new BadRequestException("Verified Chapa currency did not match the payment record.");
    }

    payment.chapaReference = chapaReference;
    payment.rawVerifyResponse = verifyResponse as unknown as Record<string, unknown>;
    payment.status = this.mapChapaStatus(chapaStatus);
    await this.paymentRepository.save(payment);

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: payment.subscriptionId }
    });

    if (!subscription) {
      throw new NotFoundException(`Subscription ${payment.subscriptionId} not found.`);
    }

    subscription.chapaReference = chapaReference;

    if (payment.status === PaymentStatus.SUCCESS) {
      const now = new Date();
      const intervalMonths =
        subscription.plan.interval === SubscriptionPlanInterval.ANNUAL ? 12 : 1;
      subscription.status = SubscriptionStatus.ACTIVE;
      subscription.startsAt = subscription.startsAt ?? now;
      subscription.lastPaymentAt = now;
      subscription.expiresAt = this.addMonths(subscription.startsAt, intervalMonths);
      subscription.nextBillingAt = subscription.expiresAt;
    } else if (payment.status === PaymentStatus.FAILED || payment.status === PaymentStatus.CANCELED) {
      subscription.status = SubscriptionStatus.PAST_DUE;
    } else if (payment.status === PaymentStatus.REFUNDED) {
      subscription.status = SubscriptionStatus.CANCELED;
      subscription.canceledAt = new Date();
    }

    await this.subscriptionRepository.save(subscription);

    if (subscription.status === SubscriptionStatus.ACTIVE) {
      await this.ensureReaderAccount(subscription);
      await this.growthService.applyReferralConversionForSubscription(subscription);
    }
  }

  private mapChapaStatus(status: string) {
    switch (status) {
      case "success":
        return PaymentStatus.SUCCESS;
      case "pending":
        return PaymentStatus.PENDING;
      case "failed":
        return PaymentStatus.FAILED;
      case "cancelled":
      case "canceled":
        return PaymentStatus.CANCELED;
      case "refunded":
      case "refunding":
      case "reversed":
        return PaymentStatus.REFUNDED;
      default:
        return PaymentStatus.PENDING;
    }
  }

  private async ensureDefaultPlans() {
    const existingCount = await this.planRepository.count();
    if (existingCount > 0) {
      return;
    }

    await this.planRepository.save(
      defaultPlans.map((plan) => this.planRepository.create(plan))
    );
  }

  private buildTxRef(planCode: string) {
    return `kumneger-${planCode}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  private getChapaBaseUrl() {
    return this.configService.get<string>("CHAPA_BASE_URL", "https://api.chapa.co");
  }

  private buildReturnUrl(txRef: string) {
    const configuredReturnUrl =
      this.configService.getOrThrow<string>("CHAPA_RETURN_URL");
    const separator = configuredReturnUrl.includes("?") ? "&" : "?";
    return `${configuredReturnUrl}${separator}tx_ref=${encodeURIComponent(txRef)}`;
  }

  private isValidWebhookSignature(
    payload: Record<string, unknown>,
    headers: { chapaSignature?: string; xChapaSignature?: string },
    secret: string
  ) {
    const payloadSignature = createHmac("sha256", secret)
      .update(JSON.stringify(payload))
      .digest("hex");
    const secretSignature = createHmac("sha256", secret).update(secret).digest("hex");

    return [headers.xChapaSignature, headers.chapaSignature].some((header) =>
      header
        ? this.safeCompare(
            header,
            header === headers.xChapaSignature ? payloadSignature : secretSignature
          )
        : false
    );
  }

  private safeCompare(left: string, right: string) {
    const leftBuffer = Buffer.from(left);
    const rightBuffer = Buffer.from(right);

    if (leftBuffer.length !== rightBuffer.length) {
      return false;
    }

    return timingSafeEqual(leftBuffer, rightBuffer);
  }

  private addMonths(date: Date, months: number) {
    const next = new Date(date);
    next.setMonth(next.getMonth() + months);
    return next;
  }
}
