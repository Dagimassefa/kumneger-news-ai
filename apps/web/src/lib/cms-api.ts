export type CmsArticleStatus =
  | "draft"
  | "in_review"
  | "scheduled"
  | "published"
  | "unpublished";

export type CmsArticleAccess = "metered" | "free" | "subscriber_only";

export type CmsCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CmsTag = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

export type CmsRevision = {
  id: string;
  headline: string;
  summary: string;
  content: string;
  status: CmsArticleStatus;
  access: CmsArticleAccess;
  tagNames: string[];
  categoryNames: string[];
  editedByName: string;
  changeSummary: string | null;
  createdAt: string;
};

export type CmsFactCheckReport = {
  id: string;
  verdict: "supported" | "refuted" | "mixed" | "insufficient";
  credibilityScore: number;
  evidence: Array<{
    sourceName: string;
    url: string;
    language: string;
    snippet: string;
    stance: "supports" | "refutes" | "neutral";
    trustTier: number;
  }>;
  modelVersion: string;
  checkedAt: string;
};

export type CmsArticle = {
  id: string;
  headline: string;
  slug: string;
  summary: string;
  content: string;
  heroImageUrl: string | null;
  galleryImageUrls: string[] | null;
  authorName: string;
  reviewerName: string | null;
  status: CmsArticleStatus;
  access: CmsArticleAccess;
  featured: boolean;
  pinned: boolean;
  publishedAt: string | null;
  sourcePublishedAt: string | null;
  scheduledFor: string | null;
  version: number;
  seoTitle: string | null;
  seoDescription: string | null;
  categories: CmsCategory[];
  tags: CmsTag[];
  revisions?: CmsRevision[];
  originSource: { id: string; name: string; language: string } | null;
  originSourceUrl: string | null;
  autoPublished: boolean;
  factCheckReport: CmsFactCheckReport | null;
  createdAt: string;
  updatedAt: string;
};

export type CmsOverview = {
  roles: Array<{
    role: string;
    capabilities: string[];
  }>;
  workflow: CmsArticleStatus[];
  accessModes: CmsArticleAccess[];
};

export type CmsFetchResult<T> = {
  data: T;
  isFallback: boolean;
};

function getApiBaseUrl() {
  return (
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:4000"
  );
}

async function fetchCms<T>(path: string, fallback: T): Promise<CmsFetchResult<T>> {
  try {
    const token = await getEditorialToken();
    const response = await fetch(`${getApiBaseUrl()}/api/cms${path}`, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`
          }
        : undefined,
      next: { revalidate: 0 }
    });

    if (!response.ok) {
      return { data: fallback, isFallback: true };
    }

    const data = (await response.json()) as T;
    return { data, isFallback: false };
  } catch {
    return { data: fallback, isFallback: true };
  }
}

export async function getCmsOverview() {
  return fetchCms<CmsOverview>("/overview", {
    roles: [],
    workflow: [],
    accessModes: []
  });
}

export async function getCmsArticles(search?: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return fetchCms<CmsArticle[]>(`/articles${query}`, []);
}

export async function getCmsArticle(id: string) {
  return fetchCms<CmsArticle | null>(`/articles/${encodeURIComponent(id)}`, null);
}

export async function getCmsCategories() {
  return fetchCms<CmsCategory[]>("/categories", []);
}

export async function getCmsTags() {
  return fetchCms<CmsTag[]>("/tags", []);
}

export function formatCmsLabel(value: string) {
  return value.replaceAll("_", " ");
}
import { getEditorialToken } from "./editorial-session";
