import { getReaderKey } from "./reader-session";
import { getReaderAuthToken } from "./reader-auth-session";

export type ReaderFactCheckEvidence = {
  sourceName: string;
  url: string;
  language: string;
  snippet: string;
  stance: "supports" | "refutes" | "neutral";
  trustTier: number;
};

export type ReaderFeedArticle = {
  id: string;
  slug: string;
  headline: string;
  summary: string;
  heroImageUrl: string | null;
  authorName: string;
  access: "metered" | "free" | "subscriber_only";
  featured: boolean;
  pinned: boolean;
  publishedAt: string | null;
  sourcePublishedAt: string | null;
  origin: { sourceName: string; sourceUrl: string | null; language: string } | null;
  factCheck: {
    verdict: "supported" | "refuted" | "mixed" | "insufficient";
    evidence: ReaderFactCheckEvidence[];
  } | null;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  tags: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
};

export type ReaderHomeResponse = {
  personalizationMode: "affinity_personalized" | "editorial_fallback";
  topStories: ReaderFeedArticle[];
  trendingStories: ReaderFeedArticle[];
  recommendedStories: ReaderFeedArticle[];
};

export type ReaderArticleResponse = {
  article: ReaderFeedArticle & {
    content: string | null;
    previewContent: string;
    galleryImageUrls?: string[];
  };
  access: {
    allow: boolean;
    decision:
      | "free_article"
      | "meter_available"
      | "previously_read"
      | "subscriber_required"
      | "quota_exhausted"
      | "active_subscriber";
    quota: number;
    used: number;
    remaining: number;
    hasReadBefore: boolean;
    paywallMessage: string;
  };
  recommendations: ReaderFeedArticle[];
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

async function fetchReader<T>(path: string, fallback: T, headers?: Record<string, string>) {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/reader${path}`, {
      headers,
      cache: "no-store"
    });

    if (!response.ok) {
      return { data: fallback, isFallback: true };
    }

    return {
      data: (await response.json()) as T,
      isFallback: false
    };
  } catch {
    return { data: fallback, isFallback: true };
  }
}

export async function getReaderFeed() {
  return fetchReader<ReaderFeedArticle[]>("/feed", []);
}

export async function getReaderHome() {
  const readerKey = await getReaderKey();
  const query = `?readerKey=${encodeURIComponent(readerKey)}`;
  return fetchReader<ReaderHomeResponse>(`/home${query}`, {
    personalizationMode: "editorial_fallback",
    topStories: [],
    trendingStories: [],
    recommendedStories: []
  });
}

export async function getReaderArticle(slug: string) {
  const readerKey = await getReaderKey();
  const authToken = await getReaderAuthToken();
  const query = `?readerKey=${encodeURIComponent(readerKey)}`;
  const headers = authToken ? { Authorization: `Bearer ${authToken}` } : undefined;
  return fetchReader<ReaderArticleResponse>(`/articles/${slug}${query}`, {
    article: {
      id: "fallback",
      slug,
      headline: "Story unavailable",
      summary: "We couldn't load this story right now.",
      heroImageUrl: null,
      authorName: "Kumneger Media",
      access: "metered",
      featured: false,
      pinned: false,
      publishedAt: null,
      sourcePublishedAt: null,
      origin: null,
      factCheck: null,
      categories: [],
      tags: [],
      content: null,
      previewContent: ""
    },
    access: {
      allow: false,
      decision: "quota_exhausted",
      quota: 0,
      used: 0,
      remaining: 0,
      hasReadBefore: false,
      paywallMessage: "The reader service is unavailable right now."
    },
    recommendations: []
  }, headers);
}
