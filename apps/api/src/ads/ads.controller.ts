import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards
} from "@nestjs/common";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { EditorialRole } from "../cms/enums/editorial-role.enum";
import { AdsService } from "./ads.service";
import { CreateAdvertisementDto } from "./dto/create-advertisement.dto";
import { UpdateAdvertisementDto } from "./dto/update-advertisement.dto";

/** Newsroom management of advertisements. */
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(EditorialRole.MANAGING_EDITOR, EditorialRole.ADMIN)
@Controller("cms/ads")
export class AdsAdminController {
  constructor(private readonly adsService: AdsService) {}

  @Get()
  list() {
    return this.adsService.listAll();
  }

  @Post()
  create(@Body() dto: CreateAdvertisementDto) {
    return this.adsService.create(dto);
  }

  @Patch(":id")
  update(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateAdvertisementDto) {
    return this.adsService.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.adsService.remove(id);
  }
}

/** Public endpoints used by the reader site. */
@Controller("ads")
export class AdsPublicController {
  constructor(private readonly adsService: AdsService) {}

  @Get("active")
  listActive() {
    return this.adsService.listActive();
  }

  /** Called by the browser's link "ping" when a reader clicks an ad. */
  @Post(":id/click")
  @HttpCode(204)
  async recordClick(@Param("id", ParseUUIDPipe) id: string) {
    await this.adsService.recordClick(id);
  }
}
