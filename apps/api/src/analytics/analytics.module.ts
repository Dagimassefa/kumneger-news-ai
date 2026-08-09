import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { PaymentTransactionEntity } from "../billing/entities/payment-transaction.entity";
import { SubscriptionEntity } from "../billing/entities/subscription.entity";
import { ArticleEntity } from "../cms/entities/article.entity";
import { ArticleReadEntity } from "../reader/entities/article-read.entity";
import { AnalyticsController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";
import { RecommendationEventEntity } from "./entities/recommendation-event.entity";

@Module({
  imports: [
    AuthModule,
    TypeOrmModule.forFeature([
      ArticleEntity,
      ArticleReadEntity,
      SubscriptionEntity,
      PaymentTransactionEntity,
      RecommendationEventEntity
    ])
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService]
})
export class AnalyticsModule {}
