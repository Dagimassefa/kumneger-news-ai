import { notFound } from "next/navigation";
import { PaywallCard } from "@/components/reader/paywall-card";
import { getReaderArticle } from "@/lib/reader/reader-api";

export default async function StoryPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { data, isFallback } = await getReaderArticle(slug);

  if (data.article.id === "fallback" && isFallback) {
    notFound();
  }

  const { article, access } = data;

  return (
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-5xl px-6 py-10 lg:px-10">
        <a
          href="/stories"
          className="inline-flex rounded-full border border-white/10 px-4 py-2 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-white"
        >
          Back to stories
        </a>

        <article className="mt-8 rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-7 lg:p-10">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-gold-soft)]">
            {article.categories[0]?.name ?? "General"} ·{" "}
            {article.access.replaceAll("_", " ")}
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight lg:text-6xl">{article.headline}</h1>
          <p className="mt-5 text-lg leading-8 text-[var(--color-mist)]">{article.summary}</p>
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-[var(--color-mist)]">
            <span>{article.authorName}</span>
            <span>{access.paywallMessage}</span>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6">
              <div className="rounded-3xl border border-white/8 bg-black/20 p-6">
                <p className="whitespace-pre-wrap text-sm leading-8 text-[var(--color-paper)]">
                  {article.content ?? `${article.previewContent}...`}
                </p>
              </div>

              {access.allow ? (
                <div className="rounded-3xl border border-[rgba(74,140,108,0.35)] bg-[rgba(74,140,108,0.12)] p-5 text-sm text-[var(--color-mint)]">
                  {access.decision === "previously_read"
                    ? "You can still access this story because you already opened it before hitting the meter."
                    : "This story is currently available to you under the active access rules."}
                </div>
              ) : (
                <div className="rounded-3xl border border-[var(--color-rust)]/20 bg-[rgba(179,92,58,0.12)] p-5 text-sm text-[var(--color-rust-soft)]">
                  Full article access is currently restricted by the paywall.
                </div>
              )}

              {data.recommendations.length > 0 ? (
                <section className="rounded-3xl border border-white/10 bg-black/20 p-6">
                  <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
                    Read Next
                  </p>
                  <div className="mt-5 grid gap-4">
                    {data.recommendations.map((item) => (
                      <a
                        key={item.id}
                        href={`/stories/${item.slug}`}
                        className="rounded-2xl border border-white/8 bg-white/4 p-4 transition hover:border-white/20"
                      >
                        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                          {item.categories[0]?.name ?? "General"}
                        </p>
                        <h2 className="mt-2 text-xl font-medium leading-tight">{item.headline}</h2>
                        <p className="mt-2 text-sm leading-7 text-[var(--color-mist)]">
                          {item.summary}
                        </p>
                      </a>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <PaywallCard
              message={access.paywallMessage}
              used={access.used}
              quota={access.quota}
              remaining={access.remaining}
            />
          </div>
        </article>
      </div>
    </main>
  );
}
