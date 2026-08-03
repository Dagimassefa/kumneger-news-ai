import { Body, Controller, Get, Post, Query, UseGuards } from "@nestjs/common";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { EditorialRole } from "../cms/enums/editorial-role.enum";
import { AnalyticsService } from "./analytics.service";

@Controller("analytics")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    EditorialRole.EDITOR,
    EditorialRole.MANAGING_EDITOR,
    EditorialRole.ADMIN
  )
  @Get("dashboard")
  getDashboard() {
    return this.analyticsService.getDashboard();
  }

  @Post("recommendations/events")
  trackRecommendationEvents(
    @Body()
    payload: {
      readerKey: string;
      items: Array<{
        articleId: string;
        sourceSlot: string;
        eventType: "impression" | "click";
      }>;
    }
  ) {
    return this.analyticsService.trackRecommendationEvents(
      payload.readerKey,
      payload.items ?? []
    );
  }
}
