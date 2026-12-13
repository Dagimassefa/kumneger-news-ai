import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getIngestionSettings, getNewsSources } from "@/lib/ingestion-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import {
  createNewsSource,
  deleteNewsSource,
  runAllSources,
  runSingleSource,
  toggleNewsSourceActive,
  updateAutoPublishThreshold
} from "./actions";
import { ScrapeProgress } from "./scrape-progress";

function getMessage(searchParams?: { created?: string; updated?: string; deleted?: string; ran?: string; error?: string }) {
  if (!searchParams) {
    return null;
  }

  if (searchParams.created) return { text: "News source added.", isError: false };
  if (searchParams.deleted) return { text: "News source removed.", isError: false };
  if (searchParams.ran === "all") return { text: "Scrape started for all active sources.", isError: false };
  if (searchParams.ran === "one") return { text: "Scrape started for that source.", isError: false };
  if (searchParams.updated === "settings") return { text: "Auto-publish threshold updated.", isError: false };
  if (searchParams.updated) return { text: "News source updated.", isError: false };
  if (searchParams.error === "offline") return { text: "The API is offline right now. Start the backend and retry.", isError: true };
  if (searchParams.error === "running") return { text: "A scrape is already running — wait for it to finish.", isError: true };
  if (searchParams.error) return { text: "That action could not be completed.", isError: true };
  return null;
}

export default async function EditorialSourcesPage({
  searchParams
}: {
  searchParams?: Promise<{ created?: string; updated?: string; deleted?: string; ran?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  const canManage = session.role === "admin" || session.role === "managing_editor";
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const [sourcesResult, settingsResult] = await Promise.all([getNewsSources(), getIngestionSettings()]);
  const sources = sourcesResult.data;
  const message = getMessage(resolvedSearchParams);

  return (
    <EditorialShell
      eyebrow="Ingestion"
      title="News sources, scraping, and auto-publish rules."
      summary="Configure which sites are scraped, force a scrape on demand, and control the credibility threshold that gates auto-publishing."
      currentPath="/editorial/sources"
      actions={
        <>
          {canManage ? <form action={runAllSources}>
            <button
              type="submit"
              className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
            >
              Scrape all now
            </button>
          </form> : null}
          <a
            href="/editorial/review-queue"
            className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Review queue
          </a>
        </>
      }
      user={session}
    >
      {message ? (
        <div
          className={`mb-6 rounded-[1.5rem] px-5 py-4 text-sm ${
            message.isError
              ? "border border-amber-400/25 bg-amber-300/10 text-[var(--color-paper)]"
              : "border border-emerald-400/25 bg-emerald-300/10 text-[var(--color-paper)]"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      <ScrapeProgress />

      {sourcesResult.isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Sources are unavailable because the ingestion API is not reachable right now.
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-3">
          {sources.map((source) => (
            <article
              key={source.id}
              className="rounded-[1.5rem] border border-white/10 bg-[var(--color-panel)] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--color-paper)]">{source.name}</p>
                  <p className="mt-1 break-all text-xs text-[var(--color-mist)]">{source.url}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--color-gold-soft)]">
                    {source.type} · {source.language.toUpperCase()} · Tier {source.trustTier} ·{" "}
                    {source.active ? "Active" : "Disabled"}
                  </p>
                </div>
                {canManage ? <div className="flex flex-wrap gap-2">
                  <form action={runSingleSource.bind(null, source.id)}>
                    <button
                      type="submit"
                      className="rounded-full border border-white/12 px-4 py-2 text-xs text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
                    >
                      Scrape now
                    </button>
                  </form>
                  <form action={toggleNewsSourceActive.bind(null, source.id, !source.active)}>
                    <button
                      type="submit"
                      className="rounded-full border border-white/12 px-4 py-2 text-xs text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
                    >
                      {source.active ? "Disable" : "Enable"}
                    </button>
                  </form>
                  <details><summary className="cursor-pointer rounded-md border border-red-300 px-4 py-2 text-xs text-red-800">Remove</summary><form action={deleteNewsSource.bind(null, source.id)} className="mt-2 rounded-md border border-red-200 bg-red-50 p-3"><p className="mb-2 text-sm text-red-900">Remove this source?</p><button type="submit" className="min-h-11 rounded-md bg-red-800 px-3 text-sm font-semibold text-white">Confirm removal</button></form></details>
                </div> : null}
              </div>
            </article>
          ))}

          {sources.length === 0 ? (
            <p className="rounded-[1.5rem] border border-white/10 bg-black/16 p-5 text-sm text-[var(--color-mist)]">
              No sources configured yet.
            </p>
          ) : null}
        </div>

        {canManage ? <div className="space-y-6">
          <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Add source</p>
            <form action={createNewsSource} className="mt-4 space-y-3">
              <label htmlFor="source-name" className="block text-sm font-medium">Source name</label>
              <input
                id="source-name" name="name"
                required
                placeholder="Source name"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="source-url" className="block text-sm font-medium">Feed URL</label>
              <input
                id="source-url" name="url"
                required
                placeholder="https://example.com/rss"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="source-type" className="block text-sm font-medium">Source type</label>
              <select
                id="source-type" name="type"
                defaultValue="rss"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              >
                <option value="rss">RSS feed</option>
                <option value="html">HTML page (advanced)</option>
              </select>
              <label htmlFor="source-language" className="block text-sm font-medium">Language code</label>
              <input
                id="source-language" name="language"
                defaultValue="en"
                placeholder="Language code (en, am, fr, es...)"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="source-trustTier" className="block text-sm font-medium">Trust tier</label>
              <select
                id="source-trustTier" name="trustTier"
                defaultValue="2"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              >
                <option value="1">Tier 1 — wire service / gov / major broadcaster</option>
                <option value="2">Tier 2 — general reputable outlet</option>
                <option value="3">Tier 3 — lower confidence</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
              >
                Add source
              </button>
            </form>
            <p className="mt-3 text-xs leading-5 text-[var(--color-mist)]">
              HTML sources need selector configuration via the API directly for now — RSS covers most of the
              starter list.
            </p>
          </article>

          <article className="rounded-[1.75rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Auto-publish threshold</p>
            <p className="mt-2 text-sm leading-6 text-[var(--color-mist)]">
              Articles that fact-check as Supported at or above this credibility score publish automatically.
              Everything else lands in the review queue.
            </p>
            <form action={updateAutoPublishThreshold} className="mt-4 flex flex-wrap items-center gap-3">
              <label htmlFor="auto-publish-threshold" className="text-sm font-medium">Score (0-100)</label>
              <input
                id="auto-publish-threshold" type="number"
                name="autoPublishThreshold"
                min={0}
                max={100}
                defaultValue={settingsResult.data.autoPublishThreshold}
                className="w-24 rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <button
                type="submit"
                className="rounded-full border border-[var(--color-gold)]/30 px-5 py-3 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
              >
                Save
              </button>
            </form>
          </article>
        </div> : null}
      </section>
    </EditorialShell>
  );
}
