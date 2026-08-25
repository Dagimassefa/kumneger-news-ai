import { Controller, Get, Headers, Param, Query } from "@nestjs/common";
import { ReaderAuthService } from "./auth/reader-auth.service";
import { ReaderService } from "./reader.service";

@Controller("reader")
export class ReaderController {
  constructor(
    private readonly readerService: ReaderService,
    private readonly readerAuthService: ReaderAuthService
  ) {}

  @Get("home")
  getHome(@Query("readerKey") readerKey?: string) {
    return this.readerService.getReaderHome(readerKey?.trim() || "anonymous-browser");
  }

  @Get("feed")
  getFeed() {
    return this.readerService.getReaderFeed();
  }

  @Get("articles/:slug")
  async getArticle(
    @Param("slug") slug: string,
    @Query("readerKey") readerKey?: string,
    @Headers("authorization") authorization?: string
  ) {
    const readerEmail = await this.readerAuthService.resolveOptionalEmail(authorization);
    return this.readerService.getArticleBySlug(
      slug,
      readerKey?.trim() || "anonymous-browser",
      readerEmail
    );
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
