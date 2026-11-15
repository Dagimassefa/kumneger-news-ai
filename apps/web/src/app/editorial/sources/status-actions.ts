"use server";

import { getEditorialToken } from "@/lib/editorial-session";

export type IngestionRunStatus = {
  running: boolean;
  startedAt: string | null;
  finishedAt: string | null;
  totalSources: number;
  completedSources: number;
  currentSourceName: string | null;
  currentArticleIndex: number;
  currentArticleCount: number;
  summaries: Array<{
    sourceId: string;
    sourceName: string;
    fetched: number;
    created: number;
    skippedDuplicate: number;
    autoPublished: number;
    reviewQueued: number;
    failed: number;
  }>;
  error: string | null;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function getIngestionRunStatus(): Promise<IngestionRunStatus | null> {
  const token = await getEditorialToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/ingestion/run/status`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as IngestionRunStatus;
  } catch {
    return null;
  }
}
