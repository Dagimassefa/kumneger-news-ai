import { getReaderFeed, getReaderHome } from "@/lib/reader/reader-api";

import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { StoryCard } from "@/components/reader/story-card";

export default async function StoriesPage() {
  const [{ data: home, isFallback }, { data: latestStories }] = await Promise.all([
    getReaderHome(),
    getReaderFeed()
  ]);
  const sections = [
    {
      title: "Latest news",
      description: "The newest stories published, most recent first.",
      items: latestStories.slice(0, 6),
      eyebrow: "Just in"
    },
    {
      title: "Top stories",
      description: "Editorially strong stories and pinned coverage.",
      items: home.topStories,
      eyebrow: "Top pick"
    },
    {
      title:
        home.personalizationMode === "affinity_personalized"
          ? "Recommended for you"
          : "Recommended by the newsroom",
      description:
        home.personalizationMode === "affinity_personalized"
          ? "Based on your recent reading patterns across categories and tags."
          : "Fallback picks while we learn more about your reading interests.",
      items: home.recommendedStories,
      eyebrow: "Recommended"
    },
    {
      title: "Trending now",
      description: "Stories getting the most reader attention this month.",
      items: home.trendingStories,
      eyebrow: "Trending"
    }
  ];

  return (
    <PublicSiteShell>
      <main className="mx-auto max-w-7xl px-6 pb-14 pt-10 lg:px-10 lg:pt-14">
        <header className="border-b-2 border-[var(--color-ink)] pb-5">
          <p className="section-label">Kumneger Media</p>
          <h1 className="display-font mt-2 text-5xl font-bold leading-tight">Stories</h1>
          <p className="mt-3 text-[var(--color-ink-muted)]">Explore the latest reporting and stories from our newsroom.</p>
          {isFallback ? <p role="status" className="mt-5 border-l-4 border-[var(--color-accent)] bg-white p-4 text-sm">Stories are temporarily unavailable. Please try again later.</p> : null}
        </header>

        <div className="mt-10 space-y-12">
          {sections.map((section) => (
            <section key={section.title}>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="section-label">{section.title}</p>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-ink-muted)]">
                    {section.description}
                  </p>
                </div>
                <span className="text-sm text-[var(--color-ink-soft)]">
                  {section.items.length} stories in this section
                </span>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {section.items.map((article) => (
                  <StoryCard
                    key={`${section.title}-${article.id}`}
                    access={article.access}
                    authorName={article.authorName}
                    category={article.categories[0]?.name ?? "General"}
                    eyebrow={section.eyebrow}
                    href={`/stories/${article.slug}`}
                    headline={article.headline}
                    summary={article.summary}
                    heroImageUrl={article.heroImageUrl}
                    publishedAt={article.publishedAt}
                    factCheck={article.factCheck}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </PublicSiteShell>
  );
}
