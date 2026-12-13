import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { AdsAdminController, AdsPublicController } from "./ads.controller";
import { AdsService } from "./ads.service";
import { AdvertisementEntity } from "./entities/advertisement.entity";

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([AdvertisementEntity])],
  controllers: [AdsAdminController, AdsPublicController],
  providers: [AdsService]
})
export class AdsModule {}
