import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SubscriptionEntity } from "../billing/entities/subscription.entity";
import { GrowthController } from "./growth.controller";
import { ReferralCodeEntity } from "./entities/referral-code.entity";
import { ReferralVisitEntity } from "./entities/referral-visit.entity";
import { GrowthService } from "./growth.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SubscriptionEntity,
      ReferralCodeEntity,
      ReferralVisitEntity
    ])
  ],
  controllers: [GrowthController],
  providers: [GrowthService],
  exports: [GrowthService]
})
export class GrowthModule {}
