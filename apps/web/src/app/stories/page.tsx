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
        <header className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2.25rem] border border-[var(--color-line)] bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(244,235,223,0.92))] p-8 shadow-[var(--shadow-strong)] lg:p-10">
            <p className="section-label">Reader edition</p>
            <h1 className="display-font mt-5 text-5xl leading-[0.96] text-[var(--color-ink)] lg:text-7xl">
              Published stories, personalized picks, and metered reader access.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-[var(--color-ink-muted)]">
              This surface blends top coverage, lightweight personalization, and trending signals
              into a cleaner reading experience with stronger visual hierarchy.
            </p>
          </div>

          <aside className="rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-7 shadow-[var(--shadow-soft)]">
            <p className="section-label">What readers get</p>
            <div className="mt-6 grid gap-4">
              {[
                "Top stories selected by the newsroom",
                "Recommendations shaped by reading behavior",
                "Metered access that keeps sampling simple"
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-[1.5rem] border border-[var(--color-line)] bg-white/75 p-4 text-sm leading-7 text-[var(--color-ink-muted)]"
                >
                  {item}
                </div>
              ))}
            </div>
            {isFallback ? (
              <div className="mt-5 rounded-[1.5rem] border border-[var(--color-line)] bg-[var(--color-warning-soft)] px-4 py-4 text-sm text-[var(--color-ink-muted)]">
                Reader API is unavailable right now, so recommendation sections may stay empty until
                the backend and database are running.
              </div>
            ) : null}
          </aside>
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
