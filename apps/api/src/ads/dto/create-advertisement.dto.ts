import { IsBoolean, IsInt, IsISO8601, IsOptional, IsString, IsUrl, Max, MaxLength, Min } from "class-validator";

// Only http(s) links, so an ad can never carry a javascript: or data: URL.
export const AD_URL_OPTIONS = { require_tld: false, require_protocol: true, protocols: ["http", "https"] };

export class CreateAdvertisementDto {
  @IsString()
  @MaxLength(120)
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  description?: string | null;

  @IsUrl(AD_URL_OPTIONS)
  @MaxLength(500)
  imageUrl!: string;

  @IsUrl(AD_URL_OPTIONS)
  @MaxLength(500)
  targetUrl!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(9999)
  sortOrder?: number;

  @IsOptional()
  @IsISO8601()
  startsAt?: string | null;

  @IsOptional()
  @IsISO8601()
  endsAt?: string | null;
}
