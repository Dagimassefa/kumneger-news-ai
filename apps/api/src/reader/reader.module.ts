import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AnalyticsModule } from "../analytics/analytics.module";
import { AuthModule } from "../auth/auth.module";
import { ArticleEntity } from "../cms/entities/article.entity";
import { SubscriptionEntity } from "../billing/entities/subscription.entity";
import { ReaderAuthController } from "./auth/reader-auth.controller";
import { ReaderAuthService } from "./auth/reader-auth.service";
import { ReaderJwtAuthGuard } from "./auth/reader-jwt-auth.guard";
import { ArticleReadEntity } from "./entities/article-read.entity";
import { ReaderAccountEntity } from "./entities/reader-account.entity";
import { ReaderController } from "./reader.controller";
import { ReaderService } from "./reader.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ArticleEntity,
      ArticleReadEntity,
      ReaderAccountEntity,
      SubscriptionEntity
    ]),
    AnalyticsModule,
    AuthModule
  ],
  controllers: [ReaderController, ReaderAuthController],
  providers: [ReaderService, ReaderAuthService, ReaderJwtAuthGuard]
})
export class ReaderModule {}
