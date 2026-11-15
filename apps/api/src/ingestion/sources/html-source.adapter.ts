import { Injectable, Logger } from "@nestjs/common";
import * as cheerio from "cheerio";
import { NewsSourceEntity } from "../entities/news-source.entity";
import { NewsSourceAdapter, RawArticle } from "./types";

const MAX_ITEMS_PER_SOURCE = 15;
const FETCH_TIMEOUT_MS = 15000;

@Injectable()
export class HtmlSourceAdapter implements NewsSourceAdapter {
  private readonly logger = new Logger(HtmlSourceAdapter.name);

  async fetchLatest(source: NewsSourceEntity): Promise<RawArticle[]> {
    const selectors = source.htmlSelectors;

    if (!selectors) {
      this.logger.warn(`Source "${source.name}" is type "html" but has no htmlSelectors configured.`);
      return [];
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
      const response = await fetch(source.url, {
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; KumnegerMediaBot/1.0)" }
      });
      clearTimeout(timeout);

      if (!response.ok) {
        this.logger.warn(`Source "${source.name}" returned HTTP ${response.status}`);
        return [];
      }

      const html = await response.text();
      const $ = cheerio.load(html);
      const results: RawArticle[] = [];

      $(selectors.itemSelector)
        .slice(0, MAX_ITEMS_PER_SOURCE)
        .each((_index, element) => {
          const node = $(element);
          const title = node.find(selectors.titleSelector).first().text().trim();
          const linkNode = node.find(selectors.linkSelector).first();
          const link = selectors.linkAttribute
            ? linkNode.attr(selectors.linkAttribute)
            : linkNode.attr("href");
          const excerpt = selectors.excerptSelector
            ? node.find(selectors.excerptSelector).first().text().trim()
            : null;

          if (!title || !link) {
            return;
          }

          const absoluteUrl = new URL(link, source.url).toString();
          results.push({
            sourceUrl: absoluteUrl,
            title,
            excerpt: excerpt || null,
            publishedAt: this.extractPublishedAt(node, selectors.dateSelector)
          });
        });

      return results;
    } catch (error) {
      this.logger.warn(`Failed to scrape source "${source.name}": ${(error as Error).message}`);
      return [];
    }
  }

  private extractPublishedAt(node: cheerio.Cheerio<any>, dateSelector?: string): Date | null {
    if (!dateSelector) {
      return null;
    }

    const dateNode = node.find(dateSelector).first();
    if (dateNode.length === 0) {
      return null;
    }

    const rawValue =
      dateNode.attr("datetime") ?? dateNode.attr("content") ?? dateNode.text().trim();

    if (!rawValue) {
      return null;
    }

    const parsed = new Date(rawValue);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
}
