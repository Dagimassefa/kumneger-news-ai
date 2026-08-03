import { IsISO8601, IsOptional, IsString, MaxLength } from "class-validator";

export class UpdateArticleStatusDto {
  @IsOptional()
  @IsISO8601()
  scheduledFor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  note?: string;
}
