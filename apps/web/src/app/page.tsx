import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { StoryCard } from "@/components/reader/story-card";
import { getReaderFeed, getReaderHome } from "@/lib/reader/reader-api";

export default async function HomePage() {
  const [{ data: home, isFallback }, { data: feed, isFallback: feedUnavailable }] = await Promise.all([getReaderHome(), getReaderFeed()]);
  const [lead, ...secondary] = home.topStories.length ? home.topStories : feed;
  const top = secondary.slice(0, 3);
  const usedIds = new Set([lead?.id, ...top.map(item => item.id)]);
  const trending = home.trendingStories.filter(item => !usedIds.has(item.id)).slice(0, 3);
  trending.forEach(item => usedIds.add(item.id));
  const recommended = home.recommendedStories.filter(item => !usedIds.has(item.id)).slice(0, 3);
  return (
    <PublicSiteShell>
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="flex items-end justify-between gap-4 border-b-2 border-[var(--color-ink)] pb-3">
          <h1 className="text-xl font-bold">Top stories</h1>
          <a href="/stories" className="text-sm font-semibold text-[var(--color-accent)]">All stories &rarr;</a>
        </div>
        {isFallback && feedUnavailable ? <p role="status" className="mt-6 border-l-4 border-[var(--color-accent)] bg-white p-4 text-sm">Stories are temporarily unavailable. Please try again later.</p> : null}
        {lead ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <article>
              <a href={`/stories/${lead.slug}`} className="group block">
                {lead.heroImageUrl ? <img src={lead.heroImageUrl} alt="" className="aspect-[16/9] w-full object-cover" /> : null}
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">{lead.categories[0]?.name ?? "News"}</p>
                <h2 className="display-font mt-2 text-4xl font-bold leading-tight group-hover:text-[var(--color-accent)] sm:text-5xl">{lead.headline}</h2>
                <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--color-ink-muted)]">{lead.summary}</p>
              </a>
              <p className="mt-4 text-sm text-[var(--color-ink-soft)]">By {lead.authorName}</p>
            </article>
            <div className="grid content-start gap-6">{top.map(article => <StoryCard key={article.id} access={article.access} authorName={article.authorName} category={article.categories[0]?.name ?? "News"} href={`/stories/${article.slug}`} headline={article.headline} summary={article.summary} heroImageUrl={article.heroImageUrl} publishedAt={article.publishedAt} />)}</div>
          </div>
        ) : !isFallback && !feedUnavailable ? <p className="py-10 text-[var(--color-ink-muted)]">No published stories are available yet.</p> : null}
        {trending.length > 0 ? <section className="mt-12"><h2 className="border-b-2 border-[var(--color-ink)] pb-3 text-xl font-bold">Trending</h2><div className="mt-6 grid gap-8 md:grid-cols-3">{trending.map(article => <StoryCard key={article.id} access={article.access} authorName={article.authorName} category={article.categories[0]?.name ?? "News"} href={`/stories/${article.slug}`} headline={article.headline} summary={article.summary} heroImageUrl={article.heroImageUrl} publishedAt={article.publishedAt} />)}</div></section> : null}
        {recommended.length > 0 ? <section className="mt-12"><h2 className="border-b-2 border-[var(--color-ink)] pb-3 text-xl font-bold">{home.personalizationMode === "affinity_personalized" ? "Recommended for you" : "More stories"}</h2><div className="mt-6 grid gap-8 md:grid-cols-3">{recommended.map(article => <StoryCard key={article.id} access={article.access} authorName={article.authorName} category={article.categories[0]?.name ?? "News"} href={`/stories/${article.slug}`} headline={article.headline} summary={article.summary} heroImageUrl={article.heroImageUrl} publishedAt={article.publishedAt} />)}</div></section> : null}
      </main>
    </PublicSiteShell>
  );
}
