import { getEditorialToken } from "./editorial-session";

export type NewsSourceType = "rss" | "html";

export type HtmlSourceSelectors = {
  itemSelector: string;
  titleSelector: string;
  linkSelector: string;
  linkAttribute?: string;
  excerptSelector?: string;
  dateSelector?: string;
};

export type NewsSource = {
  id: string;
  name: string;
  url: string;
  type: NewsSourceType;
  language: string;
  trustTier: number;
  htmlSelectors: HtmlSourceSelectors | null;
  active: boolean;
  lastFetchedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FactCheckEvidenceItem = {
  sourceName: string;
  url: string;
  language: string;
  snippet: string;
  stance: "supports" | "refutes" | "neutral";
  trustTier: number;
};

export type FactCheckReport = {
  id: string;
  verdict: "supported" | "refuted" | "mixed" | "insufficient";
  credibilityScore: number;
  evidence: FactCheckEvidenceItem[];
  modelVersion: string;
  checkedAt: string;
};

export type ReviewQueueItem = {
  id: string;
  headline: string;
  slug: string;
  summary: string;
  authorName: string;
  createdAt: string;
  sourcePublishedAt: string | null;
  originSource: { id: string; name: string; language: string } | null;
  originSourceUrl: string | null;
  factCheckReport: FactCheckReport | null;
};

export type SourceRunSummary = {
  sourceId: string;
  sourceName: string;
  fetched: number;
  created: number;
  skippedDuplicate: number;
  autoPublished: number;
  reviewQueued: number;
  failed: number;
};

export type IngestionSettings = {
  id: number;
  autoPublishThreshold: number;
  updatedAt: string;
};

export type IngestionFetchResult<T> = {
  data: T;
  isFallback: boolean;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

async function fetchIngestion<T>(path: string, fallback: T): Promise<IngestionFetchResult<T>> {
  try {
    const token = await getEditorialToken();
    const response = await fetch(`${getApiBaseUrl()}/api/ingestion${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: "no-store"
    });

    if (!response.ok) {
      return { data: fallback, isFallback: true };
    }

    return { data: (await response.json()) as T, isFallback: false };
  } catch {
    return { data: fallback, isFallback: true };
  }
}

export async function getNewsSources() {
  return fetchIngestion<NewsSource[]>("/sources", []);
}

export async function getReviewQueue() {
  return fetchIngestion<ReviewQueueItem[]>("/review-queue", []);
}

export async function getIngestionSettings() {
  return fetchIngestion<IngestionSettings>("/settings", { id: 1, autoPublishThreshold: 75, updatedAt: "" });
}
