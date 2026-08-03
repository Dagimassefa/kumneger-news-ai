import { IsEnum, IsOptional, IsString } from "class-validator";
import { ArticleAccess } from "../enums/article-access.enum";
import { ArticleStatus } from "../enums/article-status.enum";

export class ListArticlesQueryDto {
  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;

  @IsOptional()
  @IsEnum(ArticleAccess)
  access?: ArticleAccess;

  @IsOptional()
  @IsString()
  search?: string;
}
