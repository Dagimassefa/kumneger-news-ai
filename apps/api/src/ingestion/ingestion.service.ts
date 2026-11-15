import { createHash, randomUUID } from "node:crypto";
import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Not, Repository } from "typeorm";
import { CmsService } from "../cms/cms.service";
import { ArticleAccess } from "../cms/enums/article-access.enum";
import { ArticleStatus } from "../cms/enums/article-status.enum";
import { ArticleEntity } from "../cms/entities/article.entity";
import { FactCheckService } from "./fact-check/fact-check.service";
import { NewsSourceEntity } from "./entities/news-source.entity";
import { IngestedArticleEntity } from "./entities/ingested-article.entity";
import { IngestionSettingsEntity } from "./entities/ingestion-settings.entity";
import { TranslationStatus } from "./enums/translation-status.enum";
import { FactCheckVerdict } from "./enums/fact-check-verdict.enum";
import { SourceAdapterRegistry } from "./sources/source-adapter.registry";
import { TranslationService } from "./translation/translation.service";

export type SourceRunSummary = {
  sourceId: string;
  sourceName: string;
  fetched: number;
  created: number;
  skippedDuplicate: number;
  autoPublished: number;
  reviewQueued: number;
  failed: number;
};

export type IngestionRunStatus = {
  running: boolean;
  startedAt: Date | null;
  finishedAt: Date | null;
  totalSources: number;
  completedSources: number;
  currentSourceName: string | null;
  currentArticleIndex: number;
  currentArticleCount: number;
  summaries: SourceRunSummary[];
  error: string | null;
};

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);
  private runStatus: IngestionRunStatus = {
    running: false,
    startedAt: null,
    finishedAt: null,
    totalSources: 0,
    completedSources: 0,
    currentSourceName: null,
    currentArticleIndex: 0,
    currentArticleCount: 0,
    summaries: [],
    error: null
  };

  constructor(
    @InjectRepository(NewsSourceEntity)
    private readonly newsSourceRepository: Repository<NewsSourceEntity>,
    @InjectRepository(IngestedArticleEntity)
    private readonly ingestedArticleRepository: Repository<IngestedArticleEntity>,
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
    @InjectRepository(IngestionSettingsEntity)
    private readonly settingsRepository: Repository<IngestionSettingsEntity>,
    private readonly sourceAdapterRegistry: SourceAdapterRegistry,
    private readonly translationService: TranslationService,
    private readonly factCheckService: FactCheckService,
    private readonly cmsService: CmsService
  ) {}

  isRunning(): boolean {
    return this.runStatus.running;
  }

  getRunStatus(): IngestionRunStatus {
    return { ...this.runStatus, summaries: [...this.runStatus.summaries] };
  }

  async runAllSources(): Promise<SourceRunSummary[]> {
    if (this.runStatus.running) throw new ConflictException("A scrape is already running.");

    this.runStatus = {
      running: true,
      startedAt: new Date(),
      finishedAt: null,
      totalSources: 0,
      completedSources: 0,
      currentSourceName: null,
      currentArticleIndex: 0,
      currentArticleCount: 0,
      summaries: [],
      error: null
    };

    try {
      const sources = await this.newsSourceRepository.find({ where: { active: true } });
      this.runStatus.totalSources = sources.length;
      for (const source of sources) {
        this.runStatus.currentSourceName = source.name;
        const summary = await this.runSource(source);
        this.runStatus.summaries.push(summary);
        this.runStatus.completedSources += 1;
      }

      return this.runStatus.summaries;
    } catch (error) {
      this.runStatus.error = (error as Error).message;
      throw error;
    } finally {
      this.runStatus.running = false;
      this.runStatus.currentSourceName = null;
      this.runStatus.finishedAt = new Date();
    }
  }

  async runSourceById(sourceId: string): Promise<SourceRunSummary> {
    const source = await this.newsSourceRepository.findOne({ where: { id: sourceId } });

    if (!source) {
      throw new NotFoundException(`News source ${sourceId} not found`);
    }

    this.runStatus = {
      running: true,
      startedAt: new Date(),
      finishedAt: null,
      totalSources: 1,
      completedSources: 0,
      currentSourceName: source.name,
      currentArticleIndex: 0,
      currentArticleCount: 0,
      summaries: [],
      error: null
    };

    try {
      const summary = await this.runSource(source);
      this.runStatus.summaries.push(summary);
      this.runStatus.completedSources = 1;
      return summary;
    } catch (error) {
      this.runStatus.error = (error as Error).message;
      throw error;
    } finally {
      this.runStatus.running = false;
      this.runStatus.currentSourceName = null;
      this.runStatus.finishedAt = new Date();
    }
  }

  private async runSource(source: NewsSourceEntity): Promise<SourceRunSummary> {
    const summary: SourceRunSummary = {
      sourceId: source.id,
      sourceName: source.name,
      fetched: 0,
      created: 0,
      skippedDuplicate: 0,
      autoPublished: 0,
      reviewQueued: 0,
      failed: 0
    };

    const adapter = this.sourceAdapterRegistry.resolve(source.type);
    const rawArticles = await adapter.fetchLatest(source);
    summary.fetched = rawArticles.length;
    this.runStatus.currentArticleCount = rawArticles.length;
    this.runStatus.currentArticleIndex = 0;

    for (const rawArticle of rawArticles) {
      this.runStatus.currentArticleIndex += 1;

      const exists = await this.ingestedArticleRepository.findOne({
        where: { sourceUrl: rawArticle.sourceUrl }
      });

      if (exists) {
        summary.skippedDuplicate += 1;
        continue;
      }

      try {
        const outcome = await this.processRawArticle(source, rawArticle);
        summary.created += 1;
        if (outcome === "auto_published") {
          summary.autoPublished += 1;
        } else {
          summary.reviewQueued += 1;
        }
      } catch (error) {
        summary.failed += 1;
        this.logger.warn(
          `Failed to process article "${rawArticle.title}" from ${source.name}: ${(error as Error).message}`
        );
      }
    }

    source.lastFetchedAt = new Date();
    await this.newsSourceRepository.save(source);

    return summary;
  }

  private async processRawArticle(
    source: NewsSourceEntity,
    rawArticle: { sourceUrl: string; title: string; excerpt: string | null; publishedAt: Date | null }
  ): Promise<"auto_published" | "review_queued"> {
    const contentHash = createHash("sha256").update(`${rawArticle.sourceUrl}:${rawArticle.title}`).digest("hex");
    const needsTranslation = source.language !== "en";

    const translatedTitle = needsTranslation
      ? await this.translationService.translateToEnglish(rawArticle.title, source.language)
      : rawArticle.title;
    const translatedSummary = rawArticle.excerpt
      ? needsTranslation
        ? await this.translationService.translateToEnglish(rawArticle.excerpt, source.language)
        : rawArticle.excerpt
      : null;

    const claimText = translatedSummary ? `${translatedTitle}. ${translatedSummary}` : translatedTitle;
    const embedding = await this.factCheckService.embedForCorpus(claimText);

    const ingestedArticle = await this.ingestedArticleRepository.save(
      this.ingestedArticleRepository.create({
        source,
        sourceId: source.id,
        sourceUrl: rawArticle.sourceUrl,
        contentHash,
        originalLanguage: source.language,
        originalTitle: rawArticle.title,
        originalExcerpt: rawArticle.excerpt,
        translatedTitle,
        translatedSummary,
        translationStatus: needsTranslation ? TranslationStatus.TRANSLATED : TranslationStatus.NOT_NEEDED,
        embedding,
        embeddingModel: this.factCheckService.embeddingModel,
        fetchedAt: new Date(),
        sourcePublishedAt: rawArticle.publishedAt
      })
    );

    const article = await this.createDraftArticle(source, ingestedArticle, translatedTitle, translatedSummary);

    ingestedArticle.articleId = article.id;
    await this.ingestedArticleRepository.save(ingestedArticle);

    const factCheckReport = await this.factCheckService.runFactCheck(article.id, ingestedArticle);
    const threshold = await this.getAutoPublishThreshold();

    if (factCheckReport.verdict === FactCheckVerdict.SUPPORTED && factCheckReport.credibilityScore >= threshold) {
      article.status = ArticleStatus.PUBLISHED;
      article.publishedAt = new Date();
      article.autoPublished = true;
      await this.articleRepository.save(article);
      return "auto_published";
    }

    return "review_queued";
  }

  private async createDraftArticle(
    source: NewsSourceEntity,
    ingestedArticle: IngestedArticleEntity,
    translatedTitle: string,
    translatedSummary: string | null
  ): Promise<ArticleEntity> {
    const headline = translatedTitle.slice(0, 180);
    const summary = (translatedSummary ?? translatedTitle).slice(0, 280);
    const content = [
      translatedSummary ?? translatedTitle,
      `Read the full story at ${source.name}: ${ingestedArticle.sourceUrl}`
    ].join("\n\n");

    const created = await this.cmsService.createArticle({
      headline,
      slug: `${this.slugify(headline)}-${randomUUID().slice(0, 8)}`,
      summary,
      content,
      authorName: `Wire Desk — ${source.name}`,
      access: ArticleAccess.FREE,
      categoryIds: [],
      tagIds: [],
      changeSummary: "Ingested automatically from a configured news source."
    });

    const article = await this.articleRepository.findOneOrFail({ where: { id: created.id } });
    article.originSourceId = source.id;
    article.originSourceUrl = ingestedArticle.sourceUrl;
    article.sourcePublishedAt = ingestedArticle.sourcePublishedAt;
    return this.articleRepository.save(article);
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 140);
  }

  async getAutoPublishThreshold(): Promise<number> {
    const settings = await this.getOrCreateSettings();
    return settings.autoPublishThreshold;
  }

  async getOrCreateSettings(): Promise<IngestionSettingsEntity> {
    const existing = await this.settingsRepository.findOne({ where: { id: 1 } });
    if (existing) {
      return existing;
    }

    return this.settingsRepository.save(this.settingsRepository.create({ id: 1, autoPublishThreshold: 75 }));
  }

  async updateAutoPublishThreshold(autoPublishThreshold: number): Promise<IngestionSettingsEntity> {
    const settings = await this.getOrCreateSettings();
    settings.autoPublishThreshold = autoPublishThreshold;
    return this.settingsRepository.save(settings);
  }

  async getReviewQueue(): Promise<ArticleEntity[]> {
    return this.articleRepository.find({
      where: { status: ArticleStatus.DRAFT, autoPublished: false, originSourceId: Not(IsNull()) },
      relations: { factCheckReport: true, originSource: true, categories: true, tags: true },
      order: { createdAt: "DESC" }
    });
  }

  async approveReviewQueueItem(articleId: string, actorName: string): Promise<ArticleEntity> {
    const article = await this.articleRepository.findOneOrFail({ where: { id: articleId } });
    article.status = ArticleStatus.PUBLISHED;
    article.publishedAt = new Date();
    article.reviewerName = actorName;
    return this.articleRepository.save(article);
  }

  async rejectReviewQueueItem(articleId: string): Promise<void> {
    await this.articleRepository.delete({ id: articleId });
    await this.ingestedArticleRepository.update({ articleId }, { articleId: null });
  }
}
