import { Injectable } from "@nestjs/common";
import { NewsSourceType } from "../enums/news-source-type.enum";
import { HtmlSourceAdapter } from "./html-source.adapter";
import { RssSourceAdapter } from "./rss-source.adapter";
import { NewsSourceAdapter } from "./types";

@Injectable()
export class SourceAdapterRegistry {
  constructor(
    private readonly rssAdapter: RssSourceAdapter,
    private readonly htmlAdapter: HtmlSourceAdapter
  ) {}

  resolve(type: NewsSourceType): NewsSourceAdapter {
    return type === NewsSourceType.HTML ? this.htmlAdapter : this.rssAdapter;
  }
}
