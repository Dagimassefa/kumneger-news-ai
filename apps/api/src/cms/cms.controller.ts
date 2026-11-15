import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { randomUUID } from "node:crypto";
import { extname, join } from "node:path";
import { diskStorage } from "multer";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { CmsService } from "./cms.service";
import { CreateArticleDto } from "./dto/create-article.dto";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { CreateTagDto } from "./dto/create-tag.dto";
import { ListArticlesQueryDto } from "./dto/list-articles-query.dto";
import { UpdateArticleStatusDto } from "./dto/update-article-status.dto";
import { UpdateArticleDto } from "./dto/update-article.dto";
import { EditorialRole } from "./enums/editorial-role.enum";

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("cms")
export class CmsController {
  constructor(private readonly cmsService: CmsService) {}

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Get("overview")
  getOverview() {
    return this.cmsService.getEditorialOverview();
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Post("uploads")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: process.env.UPLOADS_DIR || join(process.cwd(), "uploads"),
        filename: (_request, file, callback) => {
          callback(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`);
        }
      }),
      limits: { fileSize: 8 * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!/^image\/(png|jpe?g|webp|gif|avif)$/.test(file.mimetype)) {
          callback(new BadRequestException("Only PNG, JPEG, WebP, GIF, or AVIF images are allowed."), false);
          return;
        }

        callback(null, true);
      }
    })
  )
  uploadImage(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException("No file was uploaded.");
    }

    return { path: `/uploads/${file.filename}` };
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Get("categories")
  listCategories() {
    return this.cmsService.listCategories();
  }

  @Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Post("categories")
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.cmsService.createCategory(dto);
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Get("tags")
  listTags() {
    return this.cmsService.listTags();
  }

  @Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Post("tags")
  createTag(@Body() dto: CreateTagDto) {
    return this.cmsService.createTag(dto);
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Get("articles")
  listArticles(@Query() query: ListArticlesQueryDto) {
    return this.cmsService.listArticles(query);
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Post("articles")
  createArticle(@Body() dto: CreateArticleDto) {
    return this.cmsService.createArticle(dto);
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Get("articles/:id")
  getArticle(@Param("id") id: string) {
    return this.cmsService.findArticleById(id);
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Patch("articles/:id")
  updateArticle(@Param("id") id: string, @Body() dto: UpdateArticleDto) {
    return this.cmsService.updateArticle(id, dto);
  }

  @Roles(
    EditorialRole.WRITER,
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Post("articles/:id/submit-review")
  submitForReview(
    @Param("id") id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateArticleStatusDto
  ) {
    return this.cmsService.submitForReview(id, user, dto);
  }

  @Roles(EditorialRole.EDITOR, EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Post("articles/:id/schedule")
  scheduleArticle(
    @Param("id") id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateArticleStatusDto
  ) {
    return this.cmsService.scheduleArticle(id, user, dto);
  }

  @Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Post("articles/:id/publish")
  publishArticle(
    @Param("id") id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateArticleStatusDto
  ) {
    return this.cmsService.publishArticle(id, user, dto);
  }

  @Roles(EditorialRole.EDITOR, EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
  @Post("articles/:id/unpublish")
  unpublishArticle(
    @Param("id") id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateArticleStatusDto
  ) {
    return this.cmsService.unpublishArticle(id, user, dto);
  }
}
