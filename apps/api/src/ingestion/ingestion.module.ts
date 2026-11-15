import { Injectable, Logger, Module, OnModuleInit } from "@nestjs/common";
import { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AuthModule } from "../auth/auth.module";
import { CmsModule } from "../cms/cms.module";
import { ArticleEntity } from "../cms/entities/article.entity";
import { FactCheckService } from "./fact-check/fact-check.service";
import { EmbeddingService } from "./fact-check/embedding.service";
import { NliVerifierService } from "./fact-check/nli-verifier.service";
import { RetrievalService } from "./fact-check/retrieval.service";
import { FactCheckReportEntity } from "./entities/fact-check-report.entity";
import { IngestedArticleEntity } from "./entities/ingested-article.entity";
import { IngestionSettingsEntity } from "./entities/ingestion-settings.entity";
import { NewsSourceEntity } from "./entities/news-source.entity";
import { IngestionController } from "./ingestion.controller";
import { IngestionService } from "./ingestion.service";
import { IngestionScheduler } from "./scheduler/ingestion.scheduler";
import { STARTER_NEWS_SOURCES } from "./seed/starter-sources";
import { HtmlSourceAdapter } from "./sources/html-source.adapter";
import { RssSourceAdapter } from "./sources/rss-source.adapter";
import { SourceAdapterRegistry } from "./sources/source-adapter.registry";
import { GoogleTranslationService } from "./translation/google-translation.service";
import { NllbTranslationService } from "./translation/nllb-translation.service";
import { TranslationService } from "./translation/translation.service";
import { CfaSandboxService } from "./cfa-sandbox.service";
import { ScheduledIngestionController } from "./scheduler/scheduled-ingestion.controller";

@Injectable()
class NewsSourceSeeder implements OnModuleInit {
  private readonly logger = new Logger(NewsSourceSeeder.name);

  constructor(
    @InjectRepository(NewsSourceEntity)
    private readonly newsSourceRepository: Repository<NewsSourceEntity>
  ) {}

  async onModuleInit() {
    const count = await this.newsSourceRepository.count();
    if (count > 0) {
      return;
    }

    this.logger.log("Seeding starter news source list.");
    await this.newsSourceRepository.save(
      STARTER_NEWS_SOURCES.map((source) => this.newsSourceRepository.create(source))
    );
  }
}

@Module({
  imports: [
    AuthModule,
    CmsModule,
    TypeOrmModule.forFeature([
      NewsSourceEntity,
      IngestedArticleEntity,
      FactCheckReportEntity,
      IngestionSettingsEntity,
      ArticleEntity
    ])
  ],
  controllers: [IngestionController, ScheduledIngestionController],
  providers: [
    CfaSandboxService,
    IngestionService,
    IngestionScheduler,
    SourceAdapterRegistry,
    RssSourceAdapter,
    HtmlSourceAdapter,
    TranslationService,
    NllbTranslationService,
    GoogleTranslationService,
    EmbeddingService,
    RetrievalService,
    NliVerifierService,
    FactCheckService,
    NewsSourceSeeder
  ]
})
export class IngestionModule {}
