import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { CmsController } from "./cms.controller";
import { CmsService } from "./cms.service";
import { ArticleEntity } from "./entities/article.entity";
import { ArticleRevisionEntity } from "./entities/article-revision.entity";
import { CategoryEntity } from "./entities/category.entity";
import { TagEntity } from "./entities/tag.entity";
import { UploadEntity } from "./entities/upload.entity";
import { UploadsController } from "./uploads.controller";

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([ArticleEntity, ArticleRevisionEntity, CategoryEntity, TagEntity, UploadEntity])
  ],
  controllers: [CmsController, UploadsController],
  providers: [CmsService],
  exports: [CmsService]
})
export class CmsModule {}
