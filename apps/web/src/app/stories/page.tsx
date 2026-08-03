import { getReaderHome } from "@/lib/reader/reader-api";

export default async function StoriesPage() {
  const { data: home, isFallback } = await getReaderHome();
  const sections = [
    {
      title: "Top stories",
      description: "Editorially strong stories and pinned coverage.",
      items: home.topStories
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
      items: home.recommendedStories
    },
    {
      title: "Trending now",
      description: "Stories getting the most reader attention this month.",
      items: home.trendingStories
    }
  ];

  return (
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <header className="border-b border-white/10 pb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
            Kumneger Media
          </p>
          <h1 className="mt-3 text-4xl font-semibold lg:text-6xl">
            Published stories, personalized picks, and metered reader access.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--color-mist)]">
            This reader surface now blends editorial top stories, lightweight personalization, and trending signals from real reading activity.
          </p>
          {isFallback ? (
            <div className="mt-5 rounded-2xl border border-[var(--color-gold)]/20 bg-[rgba(228,182,77,0.08)] px-4 py-3 text-sm text-[var(--color-mist)]">
              Reader API is unavailable right now, so recommendation sections may stay empty until the backend and database are running.
            </div>
          ) : null}
        </header>

        <div className="mt-8 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
                    {section.title}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[var(--color-mist)]">
                    {section.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-6 lg:grid-cols-2">
                {section.items.map((article) => (
                  <article
                    key={`${section.title}-${article.id}`}
                    className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6"
                  >
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                      {article.categories[0]?.name ?? "General"} ·{" "}
                      {article.access.replaceAll("_", " ")}
                    </p>
                    <h2 className="mt-4 text-2xl font-semibold leading-tight">
                      {article.headline}
                    </h2>
                    <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">
                      {article.summary}
                    </p>
                    <div className="mt-6 flex items-center justify-between gap-4">
                      <p className="text-sm text-[var(--color-mist)]">{article.authorName}</p>
                      <a
                        href={`/stories/${article.slug}`}
                        className="rounded-full bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink)]"
                      >
                        Read story
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
