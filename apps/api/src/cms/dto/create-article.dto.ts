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

export class CreateArticleDto {
  @IsString()
  @MaxLength(180)
  headline!: string;

  @IsString()
  @MaxLength(220)
  slug!: string;

  @IsString()
  @MaxLength(280)
  summary!: string;

  @IsString()
  content!: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  heroImageUrl?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsUrl({ require_tld: false }, { each: true })
  galleryImageUrls?: string[];

  @IsString()
  @MaxLength(120)
  authorName!: string;

  @IsEnum(ArticleAccess)
  access!: ArticleAccess;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  pinned?: boolean;

  @IsOptional()
  @IsISO8601()
  scheduledFor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  seoDescription?: string;

  @IsArray()
  @ArrayMaxSize(8)
  categoryIds!: string[];

  @IsArray()
  @ArrayMaxSize(12)
  tagIds!: string[];

  @IsOptional()
  @IsString()
  @MaxLength(280)
  changeSummary?: string;
}
