import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { SubscriptionStatus } from "../enums/subscription-status.enum";

export class ManualOverrideSubscriptionDto {
  @IsEnum(SubscriptionStatus)
  status!: SubscriptionStatus;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  notes?: string;
}
