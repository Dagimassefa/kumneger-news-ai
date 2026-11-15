import { Body, ConflictException, Controller, Delete, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/types/authenticated-user.type";
import { EditorialRole } from "../cms/enums/editorial-role.enum";
import { CreateNewsSourceDto } from "./dto/create-news-source.dto";
import { UpdateIngestionSettingsDto } from "./dto/update-ingestion-settings.dto";
import { UpdateNewsSourceDto } from "./dto/update-news-source.dto";
import { NewsSourceEntity } from "./entities/news-source.entity";
import { IngestionService } from "./ingestion.service";

const VIEW_ROLES = [
  EditorialRole.WRITER,
  EditorialRole.EDITOR,
  EditorialRole.MANAGING_EDITOR,
  EditorialRole.ADMIN
];
const MANAGE_ROLES = [EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN];

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("ingestion")
export class IngestionController {
  constructor(
    private readonly ingestionService: IngestionService,
    @InjectRepository(NewsSourceEntity)
    private readonly newsSourceRepository: Repository<NewsSourceEntity>
  ) {}

  @Roles(...VIEW_ROLES)
  @Get("sources")
  listSources() {
    return this.newsSourceRepository.find({ order: { name: "ASC" } });
  }

  @Roles(...MANAGE_ROLES)
  @Post("sources")
  createSource(@Body() dto: CreateNewsSourceDto) {
    const source = this.newsSourceRepository.create({
      ...dto,
      trustTier: dto.trustTier ?? 2,
      htmlSelectors: dto.htmlSelectors ?? null,
      active: dto.active ?? true
    });

    return this.newsSourceRepository.save(source);
  }

  @Roles(...MANAGE_ROLES)
  @Patch("sources/:id")
  async updateSource(@Param("id") id: string, @Body() dto: UpdateNewsSourceDto) {
    const source = await this.newsSourceRepository.findOneOrFail({ where: { id } });
    return this.newsSourceRepository.save(this.newsSourceRepository.merge(source, dto));
  }

  @Roles(...MANAGE_ROLES)
  @Delete("sources/:id")
  async deleteSource(@Param("id") id: string) {
    await this.newsSourceRepository.delete({ id });
    return { deleted: true };
  }

  @Roles(...MANAGE_ROLES)
  @Post("run")
  runAll() {
    if (this.ingestionService.isRunning()) {
      throw new ConflictException("A scrape is already running.");
    }

    this.ingestionService.runAllSources().catch(() => undefined);
    return { started: true };
  }

  @Roles(...MANAGE_ROLES)
  @Post("sources/:id/run")
  runSource(@Param("id") id: string) {
    if (this.ingestionService.isRunning()) {
      throw new ConflictException("A scrape is already running.");
    }

    this.ingestionService.runSourceById(id).catch(() => undefined);
    return { started: true };
  }

  @Roles(...VIEW_ROLES)
  @Get("run/status")
  getRunStatus() {
    return this.ingestionService.getRunStatus();
  }

  @Roles(...VIEW_ROLES)
  @Get("review-queue")
  getReviewQueue() {
    return this.ingestionService.getReviewQueue();
  }

  @Roles(...MANAGE_ROLES)
  @Post("review-queue/:articleId/approve")
  approve(@Param("articleId") articleId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.ingestionService.approveReviewQueueItem(articleId, user.displayName);
  }

  @Roles(...MANAGE_ROLES)
  @Post("review-queue/:articleId/reject")
  reject(@Param("articleId") articleId: string) {
    return this.ingestionService.rejectReviewQueueItem(articleId);
  }

  @Roles(...VIEW_ROLES)
  @Get("settings")
  getSettings() {
    return this.ingestionService.getOrCreateSettings();
  }

  @Roles(...MANAGE_ROLES)
  @Patch("settings")
  updateSettings(@Body() dto: UpdateIngestionSettingsDto) {
    return this.ingestionService.updateAutoPublishThreshold(dto.autoPublishThreshold);
  }
}
