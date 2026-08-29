import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { CmsController } from "./cms.controller";
import { CmsService } from "./cms.service";
import { ArticleEntity } from "./entities/article.entity";
import { ArticleRevisionEntity } from "./entities/article-revision.entity";
import { CategoryEntity } from "./entities/category.entity";
import { TagEntity } from "./entities/tag.entity";

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([ArticleEntity, ArticleRevisionEntity, CategoryEntity, TagEntity])
  ],
  controllers: [CmsController],
  providers: [CmsService],
  exports: [CmsService]
})
export class CmsModule {}
