import { IsInt, Max, Min } from "class-validator";

export class UpdateIngestionSettingsDto {
  @IsInt()
  @Min(0)
  @Max(100)
  autoPublishThreshold!: number;
}
