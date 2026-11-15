import { CredibilityPanel } from "@/components/editorial/credibility-panel";
import { EditorialShell } from "@/components/editorial/editorial-shell";
import { requireEditorialSession } from "@/lib/editorial-session";
import { getReviewQueue } from "@/lib/ingestion-api";
import { approveReviewQueueItem, rejectReviewQueueItem } from "./actions";

function getMessage(searchParams?: { approved?: string; rejected?: string; error?: string }) {
  if (!searchParams) return null;
  if (searchParams.approved) return { text: "Article approved and published.", isError: false };
  if (searchParams.rejected) return { text: "Article rejected and removed.", isError: false };
  if (searchParams.error === "offline") return { text: "The API is offline right now.", isError: true };
  if (searchParams.error) return { text: "That action could not be completed.", isError: true };
  return null;
}

export default async function EditorialReviewQueuePage({
  searchParams
}: {
  searchParams?: Promise<{ approved?: string; rejected?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const { data: items, isFallback } = await getReviewQueue();
  const message = getMessage(resolvedSearchParams);

  return (
    <EditorialShell
      eyebrow="Ingestion"
      title="Review queue for scraped stories."
      summary="Articles pulled from configured sources that didn't clear the auto-publish credibility threshold land here for a human decision."
      currentPath="/editorial/review-queue"
      actions={
        <a
          href="/editorial/sources"
          className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
        >
          Sources
        </a>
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

      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          The review queue is unavailable because the ingestion API is not reachable right now.
        </div>
      ) : null}

      <div className="space-y-6">
        {items.map((item) => (
          <article key={item.id} className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                  {item.originSource?.name ?? "Unknown source"} · Ingested{" "}
                  {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(
                    new Date(item.createdAt)
                  )}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--color-paper)]">{item.headline}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--color-mist)]">{item.summary}</p>
              </div>
              <div className="flex flex-col gap-2">
                <form action={approveReviewQueueItem.bind(null, item.id)}>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[var(--color-gold)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
                  >
                    Approve & publish
                  </button>
                </form>
                <a
                  href={`/editorial/articles/${item.id}`}
                  className="w-full rounded-full border border-white/12 px-5 py-2.5 text-center text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
                >
                  Edit first
                </a>
                <form action={rejectReviewQueueItem.bind(null, item.id)}>
                  <button
                    type="submit"
                    className="w-full rounded-full border border-amber-400/25 px-5 py-2.5 text-sm text-[var(--color-paper)] transition hover:bg-amber-300/10"
                  >
                    Reject
                  </button>
                </form>
              </div>
            </div>

            <div className="mt-5">
              <CredibilityPanel
                factCheck={item.factCheckReport}
                origin={
                  item.originSource
                    ? {
                        sourceName: item.originSource.name,
                        sourceUrl: item.originSourceUrl,
                        language: item.originSource.language,
                        publishedAt: item.sourcePublishedAt
                      }
                    : null
                }
              />
            </div>
          </article>
        ))}

        {items.length === 0 ? (
          <p className="rounded-[1.5rem] border border-white/10 bg-black/16 p-6 text-sm text-[var(--color-mist)]">
            Nothing waiting for review right now.
          </p>
        ) : null}
      </div>
    </EditorialShell>
  );
}
