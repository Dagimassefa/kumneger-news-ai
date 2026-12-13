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
  searchParams?: Promise<{ approved?: string; rejected?: string; error?: string; page?: string }>;
}) {
  const session = await requireEditorialSession();
  const canManage = session.role === "admin" || session.role === "managing_editor";
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const { data: items, isFallback } = await getReviewQueue();
  const message = getMessage(resolvedSearchParams);
  const totalPages = Math.max(1, Math.ceil(items.length / 20));
  const requestedPage = Number(resolvedSearchParams?.page ?? 1);
  const page = Number.isInteger(requestedPage) ? Math.max(1, Math.min(totalPages, requestedPage)) : 1;
  const visibleItems = items.slice((page - 1) * 20, page * 20);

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
        {visibleItems.map((item) => (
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
                {canManage ? <details><summary className="cursor-pointer rounded-md bg-[var(--color-gold)] px-4 py-3 text-center text-sm font-semibold text-white">Approve &amp; publish</summary><form action={approveReviewQueueItem.bind(null, item.id)} className="mt-2 rounded-md border border-gray-200 bg-white p-3"><p className="mb-2 text-sm">Publish this story now?</p><button type="submit" className="min-h-11 rounded-md bg-[#b30d05] px-3 text-sm font-semibold text-white">Confirm publication</button></form></details> : null}
                <a
                  href={`/editorial/articles/${item.id}`}
                  className="w-full rounded-full border border-white/12 px-5 py-2.5 text-center text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
                >
                  Edit first
                </a>
                {canManage ? <details><summary className="cursor-pointer rounded-md border border-gray-300 px-4 py-3 text-center text-sm">Reject</summary><form action={rejectReviewQueueItem.bind(null, item.id)} className="mt-2 rounded-md border border-red-200 bg-red-50 p-3"><p className="mb-2 text-sm">Reject this story?</p><button type="submit" className="min-h-11 rounded-md bg-red-800 px-3 text-sm font-semibold text-white">Confirm rejection</button></form></details> : null}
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
      {items.length > 20 ? <nav aria-label="Review queue pages" className="mt-5 flex flex-wrap gap-4 text-sm"><span>Page {page} of {totalPages} ({items.length} stories)</span>{page > 1 ? <a href={`/editorial/review-queue?page=${page - 1}`} className="underline">Previous</a> : null}{page < totalPages ? <a href={`/editorial/review-queue?page=${page + 1}`} className="underline">Next</a> : null}</nav> : null}
    </EditorialShell>
  );
}
