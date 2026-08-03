import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Between, In, Repository } from "typeorm";
import { PaymentStatus } from "../billing/enums/payment-status.enum";
import { SubscriptionStatus } from "../billing/enums/subscription-status.enum";
import { PaymentTransactionEntity } from "../billing/entities/payment-transaction.entity";
import { SubscriptionEntity } from "../billing/entities/subscription.entity";
import { ArticleStatus } from "../cms/enums/article-status.enum";
import { ArticleEntity } from "../cms/entities/article.entity";
import { ArticleReadEntity } from "../reader/entities/article-read.entity";
import { RecommendationEventEntity } from "./entities/recommendation-event.entity";

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
    @InjectRepository(ArticleReadEntity)
    private readonly articleReadRepository: Repository<ArticleReadEntity>,
    @InjectRepository(SubscriptionEntity)
    private readonly subscriptionRepository: Repository<SubscriptionEntity>,
    @InjectRepository(PaymentTransactionEntity)
    private readonly paymentRepository: Repository<PaymentTransactionEntity>,
    @InjectRepository(RecommendationEventEntity)
    private readonly recommendationEventRepository: Repository<RecommendationEventEntity>
  ) {}

  async getDashboard() {
    const monthStart = this.startOfMonth(new Date("2026-08-03T00:00:00.000Z"));
    const monthEnd = this.endOfMonth(monthStart);
    const [reads, subscriptions, payments, articles, recommendationEvents] =
      await Promise.all([
        this.articleReadRepository.find({
          where: {
            firstReadAt: Between(monthStart, monthEnd)
          }
        }),
        this.subscriptionRepository.find(),
        this.paymentRepository.find(),
        this.articleRepository.find({
          where: {
            status: ArticleStatus.PUBLISHED
          },
          relations: {
            categories: true,
            tags: true
          }
        }),
        this.recommendationEventRepository.find({
          where: {
            createdAt: Between(monthStart, monthEnd)
          }
        })
      ]);

    const distinctReaders = new Set(reads.map((item) => item.readerKey)).size;
    const successfulPayments = payments.filter(
      (payment) => payment.status === PaymentStatus.SUCCESS
    );
    const activeSubscriptions = subscriptions.filter(
      (subscription) => subscription.status === SubscriptionStatus.ACTIVE
    );
    const churnedSubscriptions = subscriptions.filter((subscription) =>
      [SubscriptionStatus.CANCELED, SubscriptionStatus.EXPIRED].includes(
        subscription.status
      )
    );

    const conversionRate =
      distinctReaders > 0
        ? Number(
            ((successfulPayments.length / distinctReaders) * 100).toFixed(1)
          )
        : 0;

    const churnRate =
      subscriptions.length > 0
        ? Number(
            ((churnedSubscriptions.length / subscriptions.length) * 100).toFixed(1)
          )
        : 0;

    const readCounts = new Map<string, number>();
    for (const read of reads) {
      readCounts.set(read.articleId, (readCounts.get(read.articleId) ?? 0) + 1);
    }

    const topContent = [...articles]
      .map((article) => ({
        id: article.id,
        slug: article.slug,
        headline: article.headline,
        authorName: article.authorName,
        category: article.categories[0]?.name ?? "General",
        access: article.access,
        reads: readCounts.get(article.id) ?? 0
      }))
      .sort((left, right) => right.reads - left.reads)
      .slice(0, 8);

    const recommendationImpressions = recommendationEvents.filter(
      (event) => event.eventType === "impression"
    ).length;
    const recommendationClicks = recommendationEvents.filter(
      (event) => event.eventType === "click"
    ).length;
    const recommendationCtr =
      recommendationImpressions > 0
        ? Number(
            ((recommendationClicks / recommendationImpressions) * 100).toFixed(1)
          )
        : 0;

    const uptimeSummary = {
      appHealth: "healthy",
      apiReachable: true,
      paymentVerificationsThisMonth: successfulPayments.length,
      note:
        "Synthetic uptime monitoring is not yet integrated. This snapshot reflects internal application data only."
    };

    return {
      kpis: {
        distinctReaders,
        activeSubscriptions: activeSubscriptions.length,
        successfulPayments: successfulPayments.length,
        conversionRate,
        churnRate,
        recommendationCtr
      },
      topContent,
      recommendation: {
        impressions: recommendationImpressions,
        clicks: recommendationClicks,
        ctr: recommendationCtr
      },
      revenue: {
        successfulPayments: successfulPayments.length,
        grossEarningsEtb: successfulPayments
          .reduce((sum, payment) => sum + Number(payment.amount), 0)
          .toFixed(2)
      },
      uptime: uptimeSummary
    };
  }

  async trackRecommendationEvents(
    readerKey: string,
    items: Array<{ articleId: string; sourceSlot: string; eventType: "impression" | "click" }>
  ) {
    if (items.length === 0) {
      return;
    }

    await this.recommendationEventRepository.save(
      items.map((item) =>
        this.recommendationEventRepository.create({
          readerKey,
          articleId: item.articleId,
          sourceSlot: item.sourceSlot,
          eventType: item.eventType
        })
      )
    );
  }

  private startOfMonth(date: Date) {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  }

  private endOfMonth(date: Date) {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
  }
}
