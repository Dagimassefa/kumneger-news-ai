import { getEditorialToken } from "./editorial-session";

export type PublicAd = {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  targetUrl: string;
};

export type CmsAd = PublicAd & {
  isActive: boolean;
  sortOrder: number;
  startsAt: string | null;
  endsAt: string | null;
  clicks: number;
  createdAt: string;
  updatedAt: string;
};

export function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

/** Ads for the reader site. Never throws: no ads is better than a broken story page. */
export async function getActiveAds(): Promise<PublicAd[]> {
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/ads/active`, { next: { revalidate: 60 } });
    if (!response.ok) {
      return [];
    }
    return (await response.json()) as PublicAd[];
  } catch {
    return [];
  }
}

export async function getCmsAds(): Promise<{ data: CmsAd[]; isFallback: boolean }> {
  try {
    const token = await getEditorialToken();
    const response = await fetch(`${getApiBaseUrl()}/api/cms/ads`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      cache: "no-store"
    });
    if (!response.ok) {
      return { data: [], isFallback: true };
    }
    return { data: (await response.json()) as CmsAd[], isFallback: false };
  } catch {
    return { data: [], isFallback: true };
  }
}

/** The newsroom works in Addis Ababa time (UTC+3, no daylight saving). */
const NEWSROOM_OFFSET = "+03:00";

/** "2026-12-13T09:00" from a datetime-local input -> ISO instant in newsroom time. */
export function newsroomLocalToIso(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const date = new Date(`${trimmed.length === 16 ? `${trimmed}:00` : trimmed}${NEWSROOM_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** ISO instant -> "2026-12-13T09:00" for a datetime-local input, in newsroom time. */
export function isoToNewsroomLocal(value: string | null) {
  if (!value) {
    return "";
  }
  const shifted = new Date(new Date(value).getTime() + 3 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 16);
}
