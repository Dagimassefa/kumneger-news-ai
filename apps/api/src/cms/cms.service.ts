import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ILike, In, Repository } from "typeorm";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { CreateArticleDto } from "./dto/create-article.dto";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { CreateTagDto } from "./dto/create-tag.dto";
import { ListArticlesQueryDto } from "./dto/list-articles-query.dto";
import { UpdateArticleStatusDto } from "./dto/update-article-status.dto";
import { UpdateArticleDto } from "./dto/update-article.dto";
import { ArticleAccess } from "./enums/article-access.enum";
import { ArticleStatus } from "./enums/article-status.enum";
import { EditorialRole } from "./enums/editorial-role.enum";
import { ArticleEntity } from "./entities/article.entity";
import { ArticleRevisionEntity } from "./entities/article-revision.entity";
import { CategoryEntity } from "./entities/category.entity";
import { TagEntity } from "./entities/tag.entity";

const roleCapabilities: Record<EditorialRole, string[]> = {
  [EditorialRole.WRITER]: ["create:draft", "edit:own-draft", "submit:review"],
  [EditorialRole.EDITOR]: ["review:article", "schedule:article", "unpublish:article"],
  [EditorialRole.MANAGING_EDITOR]: [
    "review:article",
    "schedule:article",
    "publish:article",
    "feature:article",
    "taxonomy:manage"
  ],
  [EditorialRole.ADMIN]: [
    "review:article",
    "schedule:article",
    "publish:article",
    "feature:article",
    "taxonomy:manage",
    "override:any"
  ]
};

@Injectable()
export class CmsService {
  constructor(
    @InjectRepository(ArticleEntity)
    private readonly articleRepository: Repository<ArticleEntity>,
    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,
    @InjectRepository(TagEntity)
    private readonly tagRepository: Repository<TagEntity>,
    @InjectRepository(ArticleRevisionEntity)
    private readonly revisionRepository: Repository<ArticleRevisionEntity>
  ) {}

  async createCategory(dto: CreateCategoryDto) {
    const category = this.categoryRepository.create({
      ...dto,
      description: dto.description ?? null,
      isActive: dto.isActive ?? true
    });

    return this.categoryRepository.save(category);
  }

  async listCategories() {
    return this.categoryRepository.find({ order: { name: "ASC" } });
  }

  async createTag(dto: CreateTagDto) {
    const tag = this.tagRepository.create(dto);
    return this.tagRepository.save(tag);
  }

  async listTags() {
    return this.tagRepository.find({ order: { name: "ASC" } });
  }

  async createArticle(dto: CreateArticleDto) {
    const categories = await this.loadCategories(dto.categoryIds);
    const tags = await this.loadTags(dto.tagIds);

    const article = this.articleRepository.create({
      ...dto,
      heroImageUrl: dto.heroImageUrl ?? null,
      galleryImageUrls: dto.galleryImageUrls ?? [],
      featured: dto.featured ?? false,
      pinned: dto.pinned ?? false,
      scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : null,
      seoTitle: dto.seoTitle ?? null,
      seoDescription: dto.seoDescription ?? null,
      status: dto.scheduledFor ? ArticleStatus.SCHEDULED : ArticleStatus.DRAFT,
      categories,
      tags
    });

    const savedArticle = await this.articleRepository.save(article);
    const fullArticle = await this.findArticleById(savedArticle.id);
    await this.captureRevision(fullArticle, dto.authorName, dto.changeSummary ?? "Initial draft created.");

    return this.findArticleById(savedArticle.id);
  }

  async listArticles(query: ListArticlesQueryDto) {
    const baseWhere = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.access ? { access: query.access } : {})
    };

    return this.articleRepository.find({
      where: query.search
        ? [
            { ...baseWhere, headline: ILike(`%${query.search}%`) },
            { ...baseWhere, summary: ILike(`%${query.search}%`) },
            { ...baseWhere, authorName: ILike(`%${query.search}%`) }
          ]
        : baseWhere,
      relations: {
        categories: true,
        tags: true,
        originSource: true,
        factCheckReport: true
      },
      order: { updatedAt: "DESC" }
    });
  }

  async findArticleById(id: string) {
    const article = await this.articleRepository.findOne({
      where: { id },
      relations: {
        categories: true,
        tags: true,
        revisions: true,
        originSource: true,
        factCheckReport: true
      }
    });

    if (!article) {
      throw new NotFoundException(`Article ${id} not found`);
    }

    article.revisions.sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
    return article;
  }

  async updateArticle(id: string, dto: UpdateArticleDto) {
    const article = await this.findArticleById(id);
    const categories = dto.categoryIds ? await this.loadCategories(dto.categoryIds) : article.categories;
    const tags = dto.tagIds ? await this.loadTags(dto.tagIds) : article.tags;

    const savedArticle = await this.articleRepository.save(
      this.articleRepository.merge(article, {
        ...dto,
        categories,
        tags,
        scheduledFor:
          dto.scheduledFor === undefined
            ? article.scheduledFor
            : dto.scheduledFor
              ? new Date(dto.scheduledFor)
              : null,
        version: article.version + 1
      })
    );

    const fullArticle = await this.findArticleById(savedArticle.id);
    await this.captureRevision(
      fullArticle,
      dto.authorName ?? article.authorName,
      dto.changeSummary ?? "Draft updated."
    );

    return this.findArticleById(savedArticle.id);
  }

  async submitForReview(id: string, user: AuthenticatedUser, dto: UpdateArticleStatusDto) {
    this.assertRole(user.role, [
      EditorialRole.WRITER,
      EditorialRole.EDITOR,
      EditorialRole.MANAGING_EDITOR,
      EditorialRole.ADMIN
    ]);

    return this.transitionStatus(
      id,
      user.displayName,
      ArticleStatus.IN_REVIEW,
      dto.note ?? "Submitted for editorial review."
    );
  }

  async scheduleArticle(id: string, user: AuthenticatedUser, dto: UpdateArticleStatusDto) {
    this.assertRole(user.role, [
      EditorialRole.EDITOR,
      EditorialRole.MANAGING_EDITOR,
      EditorialRole.ADMIN
    ]);

    return this.transitionStatus(
      id,
      user.displayName,
      ArticleStatus.SCHEDULED,
      dto.note ?? "Scheduled for publication.",
      dto.scheduledFor ? new Date(dto.scheduledFor) : null
    );
  }

  async publishArticle(id: string, user: AuthenticatedUser, dto: UpdateArticleStatusDto) {
    this.assertRole(user.role, [EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN]);

    return this.transitionStatus(
      id,
      user.displayName,
      ArticleStatus.PUBLISHED,
      dto.note ?? "Published to readers.",
      undefined,
      new Date()
    );
  }

  async unpublishArticle(id: string, user: AuthenticatedUser, dto: UpdateArticleStatusDto) {
    this.assertRole(user.role, [
      EditorialRole.EDITOR,
      EditorialRole.MANAGING_EDITOR,
      EditorialRole.ADMIN
    ]);

    return this.transitionStatus(
      id,
      user.displayName,
      ArticleStatus.UNPUBLISHED,
      dto.note ?? "Removed from public view."
    );
  }

  getEditorialOverview() {
    return {
      roles: Object.values(EditorialRole).map((role) => ({
        role,
        capabilities: roleCapabilities[role]
      })),
      workflow: Object.values(ArticleStatus),
      accessModes: Object.values(ArticleAccess)
    };
  }

  private async loadCategories(categoryIds: string[]) {
    if (categoryIds.length === 0) {
      return [];
    }

    return this.categoryRepository.findBy({ id: In(categoryIds) });
  }

  private async loadTags(tagIds: string[]) {
    if (tagIds.length === 0) {
      return [];
    }

    return this.tagRepository.findBy({ id: In(tagIds) });
  }

  private assertRole(actorRole: EditorialRole, allowedRoles: EditorialRole[]) {
    if (!allowedRoles.includes(actorRole)) {
      throw new ForbiddenException(`Role ${actorRole} cannot perform this action`);
    }
  }

  private async transitionStatus(
    id: string,
    actorName: string,
    nextStatus: ArticleStatus,
    note: string,
    scheduledFor?: Date | null,
    publishedAt?: Date | null
  ) {
    const article = await this.findArticleById(id);
    article.status = nextStatus;
    article.reviewerName = actorName;
    article.version += 1;

    if (scheduledFor !== undefined) {
      article.scheduledFor = scheduledFor;
    }

    if (publishedAt !== undefined) {
      article.publishedAt = publishedAt;
    }

    const savedArticle = await this.articleRepository.save(article);
    const fullArticle = await this.findArticleById(savedArticle.id);
    await this.captureRevision(fullArticle, actorName, note);

    return fullArticle;
  }

  private async captureRevision(article: ArticleEntity, editorName: string, changeSummary: string) {
    const revision = this.revisionRepository.create({
      articleId: article.id,
      headline: article.headline,
      summary: article.summary,
      content: article.content,
      status: article.status,
      access: article.access,
      tagNames: article.tags.map((tag) => tag.name),
      categoryNames: article.categories.map((category) => category.name),
      editedByName: editorName,
      changeSummary
    });

    await this.revisionRepository.save(revision);
  }
}
