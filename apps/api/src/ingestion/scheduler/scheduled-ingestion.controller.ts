import { Controller, Get, Headers, Logger, Post, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { timingSafeEqual } from "node:crypto";
import { IngestionService } from "../ingestion.service";

@Controller("ingestion/scheduled")
export class ScheduledIngestionController {
  private readonly logger = new Logger(ScheduledIngestionController.name);
  constructor(private readonly ingestion: IngestionService, private readonly config: ConfigService) {}

  private authorize(header?: string) {
    const secret = this.config.get<string>("INGESTION_CRON_SECRET");
    const expected = Buffer.from(`Bearer ${secret ?? ""}`);
    const actual = Buffer.from(header ?? "");
    if (!secret || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      throw new UnauthorizedException();
    }
  }

  @Post()
  start(@Headers("authorization") authorization?: string) {
    this.authorize(authorization);
    const alreadyRunning = this.ingestion.isRunning();
    if (!alreadyRunning) {
      void this.ingestion.runAllSources().catch(() => this.logger.error("Scheduled ingestion failed; inspect run status."));
    }
    return { alreadyRunning, startedAt: this.ingestion.getRunStatus().startedAt };
  }

  @Get("status")
  status(@Headers("authorization") authorization?: string) {
    this.authorize(authorization);
    return this.ingestion.getRunStatus();
  }
}
