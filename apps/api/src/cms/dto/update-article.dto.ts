import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength
} from "class-validator";
import { ArticleAccess } from "../enums/article-access.enum";

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  @MaxLength(180)
  headline?: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  summary?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  heroImageUrl?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsUrl({ require_tld: false }, { each: true })
  galleryImageUrls?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorName?: string;

  @IsOptional()
  @IsEnum(ArticleAccess)
  access?: ArticleAccess;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  pinned?: boolean;

  @IsOptional()
  @IsISO8601()
  scheduledFor?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  seoDescription?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  categoryIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  tagIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(280)
  changeSummary?: string;
}
