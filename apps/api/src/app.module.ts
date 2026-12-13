import { readFileSync } from "node:fs";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app.controller";
import { AdsModule } from "./ads/ads.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { AuthModule } from "./auth/auth.module";
import { BillingModule } from "./billing/billing.module";
import { CmsModule } from "./cms/cms.module";
import { GrowthModule } from "./growth/growth.module";
import { IngestionModule } from "./ingestion/ingestion.module";
import { ReaderModule } from "./reader/reader.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ["../../.env.sandbox.local", "../../.env"]
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const sslEnabled = configService.get<string>("DB_SSL", "true") === "true";
        const caPath = configService.get<string>("DB_CA_PATH");
        const shouldSynchronize =
          configService.get<string>("DB_SYNCHRONIZE", "true") === "true";

        return {
          type: "mysql" as const,
          host: configService.getOrThrow<string>("DB_HOST"),
          port: Number(configService.get<string>("DB_PORT", "3306")),
          username: configService.getOrThrow<string>("DB_USER"),
          password: configService.getOrThrow<string>("DB_PASSWORD"),
          database: configService.getOrThrow<string>("DB_NAME"),
          autoLoadEntities: true,
          synchronize: shouldSynchronize,
          ssl: sslEnabled
            ? {
                rejectUnauthorized: true,
                ca: caPath ? readFileSync(caPath, "utf8") : undefined
              }
            : undefined
        };
      }
    }),
    ScheduleModule.forRoot(),
    AdsModule,
    AnalyticsModule,
    AuthModule,
    BillingModule,
    CmsModule,
    GrowthModule,
    IngestionModule,
    ReaderModule
  ],
  controllers: [AppController]
})
export class AppModule {}
