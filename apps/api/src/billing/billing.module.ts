import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { GrowthModule } from "../growth/growth.module";
import { ReaderAccountEntity } from "../reader/entities/reader-account.entity";
import { BillingController } from "./billing.controller";
import { BillingService } from "./billing.service";
import { PaymentTransactionEntity } from "./entities/payment-transaction.entity";
import { SubscriptionPlanEntity } from "./entities/subscription-plan.entity";
import { SubscriptionEntity } from "./entities/subscription.entity";

@Module({
  imports: [
    AuthModule,
    GrowthModule,
    TypeOrmModule.forFeature([
      SubscriptionPlanEntity,
      SubscriptionEntity,
      PaymentTransactionEntity,
      ReaderAccountEntity
    ])
  ],
  controllers: [BillingController],
  providers: [BillingService]
})
export class BillingModule {}
