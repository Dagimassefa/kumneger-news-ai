import { Injectable, Logger } from "@nestjs/common";
import Parser from "rss-parser";
import { NewsSourceEntity } from "../entities/news-source.entity";
import { NewsSourceAdapter, RawArticle } from "./types";

const MAX_ITEMS_PER_SOURCE = 15;

@Injectable()
export class RssSourceAdapter implements NewsSourceAdapter {
  private readonly logger = new Logger(RssSourceAdapter.name);
  private readonly parser = new Parser({ timeout: 15000 });

  async fetchLatest(source: NewsSourceEntity): Promise<RawArticle[]> {
    try {
      const feed = await this.parser.parseURL(source.url);

      return feed.items.slice(0, MAX_ITEMS_PER_SOURCE).flatMap((item): RawArticle[] => {
        if (!item.link || !item.title) {
          return [];
        }

        return [
          {
            sourceUrl: item.link,
            title: item.title,
            excerpt: item.contentSnippet ?? item.content ?? item.summary ?? null,
            publishedAt: item.isoDate ? new Date(item.isoDate) : null
          }
        ];
      });
    } catch (error) {
      this.logger.warn(`Failed to fetch RSS feed for source "${source.name}": ${(error as Error).message}`);
      return [];
    }
  }
}
