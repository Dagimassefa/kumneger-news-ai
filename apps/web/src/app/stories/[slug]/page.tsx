import { notFound } from "next/navigation";
import { CredibilityCard } from "@/components/reader/credibility-card";
import { PaywallCard } from "@/components/reader/paywall-card";
import { getReaderArticle } from "@/lib/reader/reader-api";

import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { StoryCard } from "@/components/reader/story-card";

function formatPublishedAt(value: string | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "short"
  }).format(new Date(value));
}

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
    <PublicSiteShell>
      <main className="mx-auto max-w-7xl px-6 pb-14 pt-10 lg:px-10 lg:pt-14">
        <a
          href="/stories"
          className="inline-flex rounded-full border border-[var(--color-line-strong)] bg-white/70 px-4 py-2 text-sm font-medium text-[var(--color-ink-muted)] transition hover:bg-white hover:text-[var(--color-ink)]"
        >
          Back to stories
        </a>

        <article className="mt-6 rounded-[2.4rem] border border-[var(--color-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.8),rgba(244,235,223,0.88))] p-7 shadow-[var(--shadow-strong)] lg:p-10">
          <div className="max-w-4xl">
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-accent)]">
              {article.categories[0]?.name ?? "General"} · {article.access.replaceAll("_", " ")}
            </p>
            <h1 className="display-font mt-4 text-5xl leading-[0.98] text-[var(--color-ink)] lg:text-7xl">
              {article.headline}
            </h1>
            <p className="mt-5 text-lg leading-8 text-[var(--color-ink-muted)]">{article.summary}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-[var(--color-ink-soft)]">
              <span className="rounded-full border border-[var(--color-line)] bg-white/70 px-4 py-2">
                {article.authorName}
              </span>
              <span className="rounded-full border border-[var(--color-line)] bg-white/70 px-4 py-2">
                {access.paywallMessage}
              </span>
              {formatPublishedAt(article.publishedAt) ? (
                <span className="rounded-full border border-[var(--color-line)] bg-white/70 px-4 py-2">
                  Published {formatPublishedAt(article.publishedAt)}
                </span>
              ) : null}
            </div>
          </div>

          {article.heroImageUrl ? (
            <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-[var(--color-line)]">
              <img
                src={article.heroImageUrl}
                alt={article.headline}
                className="max-h-[28rem] w-full object-cover"
              />
            </div>
          ) : null}

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6">
              <div className="story-prose rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface-strong)] p-6 shadow-[var(--shadow-soft)] lg:p-8">
                <p className="whitespace-pre-wrap text-base leading-9 text-[var(--color-ink)]">
                  {article.content ?? `${article.previewContent}...`}
                </p>
              </div>

              {access.allow && article.galleryImageUrls && article.galleryImageUrls.length > 0 ? (
                <section className="grid gap-4 sm:grid-cols-2">
                  {article.galleryImageUrls.map((url, index) => (
                    <a
                      key={`${url}-${index}`}
                      href={url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`block overflow-hidden rounded-[1.5rem] border border-[var(--color-line)] ${
                        article.galleryImageUrls!.length % 2 === 1 && index === 0 ? "sm:col-span-2" : ""
                      }`}
                    >
                      <img
                        src={url}
                        alt={`${article.headline} — image ${index + 1}`}
                        loading="lazy"
                        className="h-full max-h-[28rem] w-full object-cover transition duration-500 hover:scale-[1.02]"
                      />
                    </a>
                  ))}
                </section>
              ) : null}

              {access.allow ? (
                <div className="rounded-[1.75rem] border border-[rgba(47,106,81,0.2)] bg-[var(--color-success-soft)] p-5 text-sm leading-7 text-[var(--color-success)]">
                  {access.decision === "active_subscriber"
                    ? "Thanks for being a subscriber — you have unlimited access to this story."
                    : access.decision === "previously_read"
                      ? "You can still access this story because you already opened it before hitting the meter."
                      : "This story is currently available to you under the active access rules."}
                </div>
              ) : (
                <div className="rounded-[1.75rem] border border-[rgba(161,76,47,0.18)] bg-[var(--color-warning-soft)] p-5 text-sm leading-7 text-[var(--color-accent)]">
                  Full article access is currently restricted by the paywall.
                </div>
              )}

              <CredibilityCard
                factCheck={article.factCheck}
                origin={
                  article.origin ? { ...article.origin, publishedAt: article.sourcePublishedAt } : null
                }
              />

              {data.recommendations.length > 0 ? (
                <section>
                  <div>
                    <p className="section-label">Read next</p>
                    <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
                      More stories readers are likely to continue with after this piece.
                    </p>
                  </div>
                  <div className="mt-6 grid gap-6">
                    {data.recommendations.map((item) => (
                      <StoryCard
                        key={item.id}
                        access={item.access}
                        authorName={item.authorName}
                        category={item.categories[0]?.name ?? "General"}
                        href={`/stories/${item.slug}`}
                        headline={item.headline}
                        summary={item.summary}
                        heroImageUrl={item.heroImageUrl}
                        publishedAt={item.publishedAt}
                        factCheck={item.factCheck}
                      />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            {access.decision !== "active_subscriber" ? (
              <PaywallCard
                message={access.paywallMessage}
                used={access.used}
                quota={access.quota}
                remaining={access.remaining}
              />
            ) : null}
          </div>
        </article>
      </main>
    </PublicSiteShell>
  );
}
