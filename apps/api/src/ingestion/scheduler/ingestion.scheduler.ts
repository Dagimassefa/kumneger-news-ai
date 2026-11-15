import { Injectable, Logger } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { IngestionService } from "../ingestion.service";
import { ConfigService } from "@nestjs/config";

// Runs once a day at 06:00 server time. Cron expressions are read by the decorator
// at class-definition time, before ConfigService is available, so this is a fixed
// literal rather than an env-configurable value.
const DAILY_INGESTION_CRON = "0 6 * * *";

@Injectable()
export class IngestionScheduler {
  private readonly logger = new Logger(IngestionScheduler.name);

  constructor(private readonly ingestionService: IngestionService, private readonly config: ConfigService) {}

  @Cron(DAILY_INGESTION_CRON)
  async handleDailyIngestion() {
    if (this.config.get<string>("INGESTION_SCHEDULER_ENABLED", "true") !== "true") return;
    if (this.ingestionService.isRunning()) return;
    this.logger.log("Starting scheduled daily news ingestion run.");
    const summary = await this.ingestionService.runAllSources();
    this.logger.log(`Scheduled ingestion complete: ${JSON.stringify(summary)}`);
  }
}
