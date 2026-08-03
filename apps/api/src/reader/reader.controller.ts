import { Controller, Get, Param, Query } from "@nestjs/common";
import { ReaderService } from "./reader.service";

@Controller("reader")
export class ReaderController {
  constructor(private readonly readerService: ReaderService) {}

  @Get("home")
  getHome(@Query("readerKey") readerKey?: string) {
    return this.readerService.getReaderHome(readerKey?.trim() || "anonymous-browser");
  }

  @Get("feed")
  getFeed() {
    return this.readerService.getReaderFeed();
  }

  @Get("articles/:slug")
  getArticle(
    @Param("slug") slug: string,
    @Query("readerKey") readerKey?: string
  ) {
    return this.readerService.getArticleBySlug(slug, readerKey?.trim() || "anonymous-browser");
  }

  @Get("articles/:slug/recommendations")
  getArticleRecommendations(
    @Param("slug") slug: string,
    @Query("readerKey") readerKey?: string
  ) {
    return this.readerService.getArticleRecommendations(
      slug,
      readerKey?.trim() || "anonymous-browser"
    );
  }
}
