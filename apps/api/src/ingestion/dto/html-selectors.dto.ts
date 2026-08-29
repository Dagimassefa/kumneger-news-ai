import { IsOptional, IsString } from "class-validator";

export class HtmlSelectorsDto {
  @IsString()
  itemSelector!: string;

  @IsString()
  titleSelector!: string;

  @IsString()
  linkSelector!: string;

  @IsOptional()
  @IsString()
  linkAttribute?: string;

  @IsOptional()
  @IsString()
  excerptSelector?: string;

  @IsOptional()
  @IsString()
  dateSelector?: string;
}
