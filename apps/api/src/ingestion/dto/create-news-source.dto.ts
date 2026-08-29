import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  ValidateNested
} from "class-validator";
import { NewsSourceType } from "../enums/news-source-type.enum";
import { HtmlSelectorsDto } from "./html-selectors.dto";

export class CreateNewsSourceDto {
  @IsString()
  @MaxLength(120)
  name!: string;

  @IsUrl({ require_tld: false })
  url!: string;

  @IsEnum(NewsSourceType)
  type!: NewsSourceType;

  @IsString()
  @MaxLength(8)
  language!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3)
  trustTier?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => HtmlSelectorsDto)
  htmlSelectors?: HtmlSelectorsDto;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
