"use client";

import { useEffect, useState } from "react";
import { getIngestionRunStatus, type IngestionRunStatus } from "./status-actions";

const POLL_WHILE_RUNNING_MS = 1200;
const POLL_WHILE_IDLE_MS = 4000;

export function ScrapeProgress() {
  const [status, setStatus] = useState<IngestionRunStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      const next = await getIngestionRunStatus();
      if (cancelled) {
        return;
      }

      setStatus(next);
      timer = setTimeout(poll, next?.running ? POLL_WHILE_RUNNING_MS : POLL_WHILE_IDLE_MS);
    }

    poll();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (!status?.running) {
    return null;
  }

  const sourceProgress =
    status.totalSources > 0 ? `source ${status.completedSources + 1} of ${status.totalSources}` : null;
  const articleProgress =
    status.currentArticleCount > 0
      ? `article ${status.currentArticleIndex} of ${status.currentArticleCount}`
      : null;
  const detail = [sourceProgress, articleProgress].filter(Boolean).join(" · ");

  return (
    <div className="mb-6 flex items-center gap-3 rounded-[1.5rem] border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-paper)]">
      <span className="h-2 w-2 flex-shrink-0 animate-pulse rounded-full bg-[var(--color-gold)]" />
      <span>
        Scraping in progress{status.currentSourceName ? ` — ${status.currentSourceName}` : ""}
        {detail ? ` (${detail})` : ""}. This runs translation and fact-checking per article, so it can take a
        little while the first time after a restart while the AI models warm up.
      </span>
    </div>
  );
}
