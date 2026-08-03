import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AnalyticsModule } from "../analytics/analytics.module";
import { ArticleEntity } from "../cms/entities/article.entity";
import { ArticleReadEntity } from "./entities/article-read.entity";
import { ReaderController } from "./reader.controller";
import { ReaderService } from "./reader.service";

@Module({
  imports: [TypeOrmModule.forFeature([ArticleEntity, ArticleReadEntity]), AnalyticsModule],
  controllers: [ReaderController],
  providers: [ReaderService]
})
export class ReaderModule {}
