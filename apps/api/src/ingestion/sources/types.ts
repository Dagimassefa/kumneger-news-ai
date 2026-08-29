import { NewsSourceEntity } from "../entities/news-source.entity";

export type RawArticle = {
  sourceUrl: string;
  title: string;
  excerpt: string | null;
  publishedAt: Date | null;
};

export interface NewsSourceAdapter {
  fetchLatest(source: NewsSourceEntity): Promise<RawArticle[]>;
}
