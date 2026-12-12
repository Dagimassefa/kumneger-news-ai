import { Injectable, NotFoundException } from "@nestjs/common";
import { AnalyticsService } from "../analytics/analytics.service";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ArticleAccess } from "../cms/enums/article-access.enum";
import { ArticleStatus } from "../cms/enums/article-status.enum";
import { ArticleEntity } from "../cms/entities/article.entity";
import { SubscriptionEntity } from "../billing/entities/subscription.entity";
import { SubscriptionStatus } from "../billing/enums/subscription-status.enum";
import { ArticleReadEntity } from "./entities/article-read.entity";

type AccessDecision =
  | "free_article"
  | "meter_available"
  | "previously_read"
  | "subscriber_required"
  | "quota_exhausted"
  | "active_subscriber";

@Injectable()
export class ReaderService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
    @InjectRepository(ArticleReadEntity)
    private readonly articleReadRepository: Repository<ArticleReadEntity>,
    @InjectRepository(SubscriptionEntity)
    private readonly subscriptionRepository: Repository<SubscriptionEntity>,
    private readonly configService: ConfigService,
    private readonly analyticsService: AnalyticsService
  ) {}

  async getReaderFeed() {
    const articles = await this.articleRepository.find({
      where: {
        status: ArticleStatus.PUBLISHED
      },
      relations: {
        categories: true,
        tags: true,
        originSource: true,
        factCheckReport: true
      },
      order: {
        publishedAt: "DESC",
        updatedAt: "DESC"
      },
      take: 24
    });

    return articles.map((article) => this.serializeFeedArticle(article));
  }

  async getReaderHome(readerKey: string) {
    const [articles, readHistory] = await Promise.all([
      this.getPublishedArticles(),
      this.articleReadRepository.find({
        where: { readerKey },
        order: { lastReadAt: "DESC" },
        take: 12
      })
    ]);

    const topStories = articles
      .filter((article) => article.featured || article.pinned)
      .slice(0, 6)
      .map((article) => this.serializeFeedArticle(article));

    const trendingArticles = await this.getTrendingArticles(articles);
    const recommendedArticles = this.getRecommendedArticles({
      articles,
      readHistory,
      limit: 6
    });

    const response = {
      personalizationMode:
        readHistory.length > 0 ? "affinity_personalized" : "editorial_fallback",
      topStories,
      trendingStories: trendingArticles.map((article) => this.serializeFeedArticle(article)),
      recommendedStories: recommendedArticles.map((article) =>
        this.serializeFeedArticle(article)
      )
    };

    await this.analyticsService.trackRecommendationEvents(
      readerKey,
      [
        ...response.topStories.map((item) => ({
          articleId: item.id,
          sourceSlot: "top_stories" as const,
          eventType: "impression" as const
        })),
        ...response.trendingStories.map((item) => ({
          articleId: item.id,
          sourceSlot: "trending_stories" as const,
          eventType: "impression" as const
        })),
        ...response.recommendedStories.map((item) => ({
          articleId: item.id,
          sourceSlot: "recommended_stories" as const,
          eventType: "impression" as const
        }))
      ]
    );

    return response;
  }

  async getArticleBySlug(slug: string, readerKey: string, readerEmail?: string | null) {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
        status: ArticleStatus.PUBLISHED
      },
      relations: {
        categories: true,
        tags: true,
        originSource: true,
        factCheckReport: true
      }
    });

    if (!article) {
      throw new NotFoundException(`Published article ${slug} not found`);
    }

    const quota = this.getMonthlyQuota();
    const monthKey = this.getMonthKey();
    const priorRead = await this.articleReadRepository.findOne({
      where: {
        readerKey,
        articleId: article.id
      }
    });

    const monthlyDistinctReads = await this.articleReadRepository.count({
      where: {
        readerKey,
        monthKey
      }
    });

    const isActiveSubscriber = await this.hasActiveSubscription(readerEmail);

    const accessState = isActiveSubscriber
      ? { allow: true as const, decision: "active_subscriber" as AccessDecision }
      : this.evaluateAccess({
          articleAccess: article.access,
          quota,
          priorRead: Boolean(priorRead),
          monthlyDistinctReads
        });

    if (accessState.allow && !priorRead && article.access === ArticleAccess.METERED) {
      await this.articleReadRepository.save(
        this.articleReadRepository.create({
          readerKey,
          articleId: article.id,
          monthKey
        })
      );
    }

    const updatedUsage =
      accessState.allow && !priorRead && article.access === ArticleAccess.METERED
        ? monthlyDistinctReads + 1
        : monthlyDistinctReads;

    return {
      article: this.serializeReaderArticle(article, accessState.allow),
      access: {
        allow: accessState.allow,
        decision: accessState.decision,
        quota,
        used: updatedUsage,
        remaining: Math.max(quota - updatedUsage, 0),
        hasReadBefore: Boolean(priorRead),
        paywallMessage: this.getPaywallMessage(accessState.decision, quota)
      },
      recommendations: (
        await this.getRelatedArticles(article.id, readerKey, 3)
      ).map((item) => this.serializeFeedArticle(item))
    };
  }

  async getArticleRecommendations(slug: string, readerKey: string) {
    const article = await this.articleRepository.findOne({
      where: {
        slug,
        status: ArticleStatus.PUBLISHED
      },
      relations: {
        categories: true,
        tags: true,
        originSource: true,
        factCheckReport: true
      }
    });

    if (!article) {
      throw new NotFoundException(`Published article ${slug} not found`);
    }

    const recommendations = await this.getRelatedArticles(article.id, readerKey, 4);
    return recommendations.map((item) => this.serializeFeedArticle(item));
  }

  private async hasActiveSubscription(readerEmail?: string | null) {
    if (!readerEmail) {
      return false;
    }

    const subscription = await this.subscriptionRepository.findOne({
      where: {
        readerEmail: readerEmail.toLowerCase(),
        status: SubscriptionStatus.ACTIVE
      }
    });

    return Boolean(subscription);
  }

  private evaluateAccess({
    articleAccess,
    quota,
    priorRead,
    monthlyDistinctReads
  }: {
    articleAccess: ArticleAccess;
    quota: number;
    priorRead: boolean;
    monthlyDistinctReads: number;
  }) {
    if (articleAccess === ArticleAccess.FREE) {
      return { allow: true, decision: "free_article" as AccessDecision };
    }

    if (articleAccess === ArticleAccess.SUBSCRIBER_ONLY) {
      return { allow: false, decision: "subscriber_required" as AccessDecision };
    }

    if (priorRead) {
      return { allow: true, decision: "previously_read" as AccessDecision };
    }

    if (monthlyDistinctReads < quota) {
      return { allow: true, decision: "meter_available" as AccessDecision };
    }

    return { allow: false, decision: "quota_exhausted" as AccessDecision };
  }

  private serializeFeedArticle(article: ArticleEntity) {
    return {
      id: article.id,
      slug: article.slug,
      headline: article.headline,
      summary: article.summary,
      heroImageUrl: article.heroImageUrl,
      authorName: article.authorName,
      access: article.access,
      featured: article.featured,
      pinned: article.pinned,
      publishedAt: article.publishedAt,
      sourcePublishedAt: article.sourcePublishedAt,
      origin: article.originSource
        ? {
            sourceName: article.originSource.name,
            sourceUrl: article.originSourceUrl,
            language: article.originSource.language
          }
        : null,
      factCheck: article.factCheckReport
        ? {
            verdict: article.factCheckReport.verdict,
            evidence: article.factCheckReport.evidence
          }
        : null,
      categories: article.categories.map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug
      })),
      tags: article.tags.map((tag) => ({
        id: tag.id,
        name: tag.name,
        slug: tag.slug
      }))
    };
  }

  private serializeReaderArticle(article: ArticleEntity, allowFullContent: boolean) {
    return {
      ...this.serializeFeedArticle(article),
      content: allowFullContent ? article.content : null,
      galleryImageUrls: allowFullContent ? (article.galleryImageUrls ?? []) : [],
      previewContent: this.buildPreview(article.content)
    };
  }

  private buildPreview(content: string) {
    return content.slice(0, 420).trimEnd();
  }

  private async getPublishedArticles() {
    return this.articleRepository.find({
      where: {
        status: ArticleStatus.PUBLISHED
      },
      relations: {
        categories: true,
        tags: true,
        originSource: true,
        factCheckReport: true
      },
      order: {
        featured: "DESC",
        pinned: "DESC",
        publishedAt: "DESC",
        updatedAt: "DESC"
      },
      take: 40
    });
  }

  private async getTrendingArticles(articles: ArticleEntity[]) {
    const monthKey = this.getMonthKey();
    const monthlyReads = await this.articleReadRepository.find({
      where: { monthKey }
    });

    const readCounts = new Map<string, number>();
    for (const read of monthlyReads) {
      readCounts.set(read.articleId, (readCounts.get(read.articleId) ?? 0) + 1);
    }

    return [...articles]
      .sort((left, right) => {
        const rightScore = (readCounts.get(right.id) ?? 0) + (right.featured ? 1 : 0);
        const leftScore = (readCounts.get(left.id) ?? 0) + (left.featured ? 1 : 0);
        return rightScore - leftScore;
      })
      .slice(0, 6);
  }

  private getRecommendedArticles({
    articles,
    readHistory,
    limit
  }: {
    articles: ArticleEntity[];
    readHistory: ArticleReadEntity[];
    limit: number;
  }) {
    if (readHistory.length === 0) {
      return articles
        .filter((article) => article.featured || article.pinned || article.access !== ArticleAccess.SUBSCRIBER_ONLY)
        .slice(0, limit);
    }

    const readArticleIds = [...new Set(readHistory.map((item) => item.articleId))];
    const readArticles = articles.filter((article) => readArticleIds.includes(article.id));

    const tagAffinity = new Map<string, number>();
    const categoryAffinity = new Map<string, number>();

    for (const article of readArticles) {
      for (const tag of article.tags) {
        tagAffinity.set(tag.slug, (tagAffinity.get(tag.slug) ?? 0) + 3);
      }

      for (const category of article.categories) {
        categoryAffinity.set(
          category.slug,
          (categoryAffinity.get(category.slug) ?? 0) + 2
        );
      }
    }

    return articles
      .filter((article) => !readArticleIds.includes(article.id))
      .map((article) => ({
        article,
        score: this.scoreArticle(article, tagAffinity, categoryAffinity)
      }))
      .sort((left, right) => right.score - left.score)
      .slice(0, limit)
      .map((item) => item.article);
  }

  private async getRelatedArticles(
    articleId: string,
    readerKey: string,
    limit: number
  ) {
    const [articles, readHistory] = await Promise.all([
      this.getPublishedArticles(),
      this.articleReadRepository.find({
        where: { readerKey },
        order: { lastReadAt: "DESC" },
        take: 12
      })
    ]);

    const target = articles.find((article) => article.id === articleId);
    if (!target) {
      return [];
    }

    const tagAffinity = new Map<string, number>();
    const categoryAffinity = new Map<string, number>();

    for (const tag of target.tags) {
      tagAffinity.set(tag.slug, 5);
    }

    for (const category of target.categories) {
      categoryAffinity.set(category.slug, 4);
    }

    const readIds = new Set(readHistory.map((item) => item.articleId));

    return articles
      .filter((article) => article.id !== articleId && !readIds.has(article.id))
      .map((article) => ({
        article,
        score: this.scoreArticle(article, tagAffinity, categoryAffinity)
      }))
      .sort((left, right) => right.score - left.score)
      .slice(0, limit)
      .map((item) => item.article);
  }

  private scoreArticle(
    article: ArticleEntity,
    tagAffinity: Map<string, number>,
    categoryAffinity: Map<string, number>
  ) {
    let score = 0;

    for (const tag of article.tags) {
      score += tagAffinity.get(tag.slug) ?? 0;
    }

    for (const category of article.categories) {
      score += categoryAffinity.get(category.slug) ?? 0;
    }

    if (article.featured) {
      score += 3;
    }

    if (article.pinned) {
      score += 2;
    }

    if (article.access === ArticleAccess.FREE) {
      score += 1;
    }

    return score;
  }

  private getMonthlyQuota() {
    return Number(this.configService.get<string>("FREE_ARTICLE_QUOTA", "5"));
  }

  private getMonthKey() {
    const now = new Date();
    const month = String(now.getUTCMonth() + 1).padStart(2, "0");
    return `${now.getUTCFullYear()}-${month}`;
  }

  private getPaywallMessage(decision: AccessDecision, quota: number) {
    switch (decision) {
      case "free_article":
        return "This article is open to all readers.";
      case "meter_available":
        return `This premium story is available within your ${quota}-article monthly sample.`;
      case "previously_read":
        return "You can keep revisiting stories you already opened this month.";
      case "subscriber_required":
        return "This story is reserved for paying subscribers.";
      case "quota_exhausted":
        return "You have used your free monthly premium reads. Subscribe to continue.";
      case "active_subscriber":
        return "You have full access to this story as an active subscriber.";
    }
  }
}
