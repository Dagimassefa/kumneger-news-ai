import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { StoryCard } from "@/components/reader/story-card";
import { getReaderHome } from "@/lib/reader/reader-api";

const trustPoints = [
  "Subscriber-first monetization with metered access",
  "Editorial workflow from draft to review to publish",
  "Recommendation surfaces tuned for relevance and discovery",
  "Fast mobile reading experience for low-bandwidth conditions"
];

export default async function HomePage() {
  const { data: home, isFallback } = await getReaderHome();
  const leadStory = home.topStories[0];
  const secondaryStories = home.topStories.slice(1, 4);
  const trendingStories = home.trendingStories.slice(0, 3);
  const editorsPicks = home.recommendedStories.slice(0, 3);

  return (
    <PublicSiteShell>
      <main>
        <section className="mx-auto max-w-7xl px-6 pb-10 pt-10 lg:px-10 lg:pt-14">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[2.25rem] border border-[var(--color-line)] bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(244,235,223,0.92))] p-8 shadow-[var(--shadow-strong)] lg:p-10">
              <p className="section-label">Independent journalism, beautifully delivered</p>
              <h1 className="display-font mt-5 max-w-4xl text-5xl leading-[0.96] text-balance text-[var(--color-ink)] lg:text-8xl">
                Journalism with substance for readers who want more than the scroll.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-[var(--color-ink-muted)]">
                Kumneger Media pairs premium reporting, thoughtful membership design, and a polished
                reading experience built for trust, depth, and daily habit.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  className="rounded-full bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)]"
                  href="/stories"
                >
                  Browse the latest stories
                </a>
                <a
                  className="rounded-full border border-[var(--color-line-strong)] px-6 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-white"
                  href="#subscription"
                >
                  See membership design
                </a>
                <a
                  className="rounded-full border border-[var(--color-line)] bg-white/70 px-6 py-3 text-sm font-semibold text-[var(--color-ink-muted)] transition hover:border-[var(--color-line-strong)] hover:text-[var(--color-ink)]"
                  href="/editorial"
                >
                  Open editorial workspace
                </a>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-7 shadow-[var(--shadow-soft)]">
                <p className="section-label">Reader experience</p>
                <div className="mt-6 grid gap-4">
                  {[
                    "Curated homepage with stronger story hierarchy",
                    "Soft paywall that respects loyalty and previous reads",
                    "Editorial workflow ready for review and publish"
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-[1.5rem] border border-[var(--color-line)] bg-white/75 p-4 text-sm leading-7 text-[var(--color-ink-muted)]"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-[var(--color-line)] bg-[linear-gradient(180deg,rgba(41,90,86,0.9),rgba(28,55,52,0.95))] p-7 text-white shadow-[var(--shadow-soft)]">
                <p className="text-sm uppercase tracking-[0.3em] text-white/70">Mission fit</p>
                <p className="display-font mt-4 text-4xl leading-tight">
                  A modern platform for public-interest reporting and loyal membership growth.
                </p>
                <ul className="mt-6 space-y-4 text-sm leading-7 text-white/78">
                  {trustPoints.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-[var(--color-accent-soft)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { value: "05", label: "Free monthly premium reads" },
              { value: "24h", label: "Fast editorial response cycles" },
              { value: "2x", label: "Stronger premium conversion paths" }
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-[1.75rem] border border-[var(--color-line)] bg-white/72 p-6 shadow-[var(--shadow-soft)]"
              >
                <p className="display-font text-5xl text-[var(--color-ink)]">{item.value}</p>
                <p className="mt-3 text-sm uppercase tracking-[0.18em] text-[var(--color-ink-soft)]">
                  {item.label}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10" id="latest">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <p className="section-label">From the newsroom</p>
              <h2 className="display-font mt-4 text-4xl leading-tight text-[var(--color-ink)] lg:text-6xl">
                Today&apos;s strongest reporting, led by the story readers need most.
              </h2>
            </div>
            <a
              href="/stories"
              className="inline-flex rounded-full border border-[var(--color-line-strong)] px-5 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-white"
            >
              View all stories
            </a>
          </div>

          {isFallback ? (
            <div className="mt-6 rounded-[1.5rem] border border-[var(--color-line)] bg-[var(--color-warning-soft)] px-5 py-4 text-sm text-[var(--color-ink-muted)]">
              The reader API is unavailable right now, so live stories cannot load. Once the API and
              database are running, this section will hydrate with published articles.
            </div>
          ) : null}

          {leadStory ? (
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <a
                href={`/stories/${leadStory.slug}`}
                className="group overflow-hidden rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-strong)]"
              >
                <div className="aspect-[16/9] overflow-hidden bg-[var(--color-line)]">
                  {leadStory.heroImageUrl ? (
                    <img
                      src={leadStory.heroImageUrl}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(41,90,86,0.16),rgba(191,132,58,0.16))]">
                      <span className="text-xs uppercase tracking-[0.3em] text-[var(--color-ink-soft)]">
                        {leadStory.categories[0]?.name ?? "General"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-7 lg:p-8">
                  <p className="text-xs uppercase tracking-[0.24em] text-[var(--color-accent)]">
                    {leadStory.categories[0]?.name ?? "General"} · {leadStory.access.replaceAll("_", " ")}
                  </p>
                  <h3 className="display-font mt-4 text-4xl leading-tight text-[var(--color-ink)] transition group-hover:text-[var(--color-accent)] lg:text-5xl">
                    {leadStory.headline}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">
                    {leadStory.summary}
                  </p>
                </div>
              </a>

              <div className="grid gap-6">
                {secondaryStories.map((article) => (
                  <StoryCard
                    key={article.id}
                    access={article.access}
                    authorName={article.authorName}
                    category={article.categories[0]?.name ?? "General"}
                    href={`/stories/${article.slug}`}
                    headline={article.headline}
                    summary={article.summary}
                    heroImageUrl={article.heroImageUrl}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-8 text-sm leading-7 text-[var(--color-ink-muted)]">
              No published stories yet. Once the editorial team publishes articles, they will appear
              here automatically.
            </div>
          )}

          {trendingStories.length > 0 ? (
            <div className="mt-12">
              <p className="section-label">Trending now</p>
              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {trendingStories.map((article) => (
                  <StoryCard
                    key={article.id}
                    access={article.access}
                    authorName={article.authorName}
                    category={article.categories[0]?.name ?? "General"}
                    eyebrow="Trending"
                    href={`/stories/${article.slug}`}
                    headline={article.headline}
                    summary={article.summary}
                    heroImageUrl={article.heroImageUrl}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {editorsPicks.length > 0 ? (
            <div className="mt-12">
              <p className="section-label">
                {home.personalizationMode === "affinity_personalized"
                  ? "Picked for you"
                  : "Editor's picks"}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-ink-muted)]">
                {home.personalizationMode === "affinity_personalized"
                  ? "Shaped by the categories and tags you've been reading lately."
                  : "A newsroom-curated shortlist while we learn your reading habits."}
              </p>
              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                {editorsPicks.map((article) => (
                  <StoryCard
                    key={article.id}
                    access={article.access}
                    authorName={article.authorName}
                    category={article.categories[0]?.name ?? "General"}
                    eyebrow="Editor's pick"
                    href={`/stories/${article.slug}`}
                    headline={article.headline}
                    summary={article.summary}
                    heroImageUrl={article.heroImageUrl}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10" id="how-it-works">
          <p className="section-label">How reader access works</p>
          <h2 className="display-font mt-4 max-w-3xl text-4xl leading-tight text-[var(--color-ink)] lg:text-6xl">
            Sample freely, hit a fair wall, then decide if membership is worth it.
          </h2>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[
              {
                step: "01",
                title: "Read free stories anytime",
                description:
                  "Every free-tagged story stays open, and premium stories count toward a monthly sample so you can try the newsroom before paying for it."
              },
              {
                step: "02",
                title: "Keep what you've already opened",
                description:
                  "Once you open a metered story, it stays accessible to you for the rest of that month even after your free quota runs out."
              },
              {
                step: "03",
                title: "Subscribe for unlimited access",
                description:
                  "A membership removes the monthly cap entirely and unlocks subscriber-only reporting, paid through Chapa via card or mobile money."
              }
            ].map((item) => (
              <article
                key={item.step}
                className="rounded-[1.75rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-7 shadow-[var(--shadow-soft)]"
              >
                <p className="display-font text-4xl text-[var(--color-accent)]">{item.step}</p>
                <h3 className="mt-4 text-xl font-semibold text-[var(--color-ink)]">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10" id="subscription">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[2.25rem] border border-[var(--color-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.84),rgba(238,230,217,0.96))] p-8 shadow-[var(--shadow-soft)] lg:p-10">
              <p className="section-label">Membership vision</p>
              <h2 className="display-font mt-4 text-4xl leading-tight text-[var(--color-ink)] lg:text-6xl">
                Let readers sample freely, then invite them into membership with real value.
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-8 text-[var(--color-ink-muted)]">
                The metered model protects premium reporting without making the site feel hostile.
                Promotional stories stay open, premium work stays protected, and previously read
                articles remain accessible after the free quota is exhausted.
              </p>
            </div>

            <div className="rounded-[2.25rem] border border-[var(--color-line)] bg-[var(--color-ink)] p-8 text-white shadow-[var(--shadow-strong)] lg:p-10">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/60">Preview plan</p>
                  <p className="display-font mt-2 text-4xl">Digital Member</p>
                </div>
                <p className="text-sm text-white/65">Monthly or annual</p>
              </div>
              <div className="space-y-4 py-6 text-sm leading-7 text-white/78">
                <p>Unlimited premium stories and commentary</p>
                <p>Saved reading history with reader consent</p>
                <p>Personalized homepage and digest eligibility</p>
                <p>Payment support via Chapa for cards and mobile money</p>
              </div>
              <a
                className="inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-background)]"
                href="/subscribe"
              >
                Start your subscription
              </a>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10" id="digest">
          <div className="rounded-[2.25rem] border border-[var(--color-line)] bg-[linear-gradient(120deg,rgba(41,90,86,0.94),rgba(31,42,46,0.96))] p-8 text-white shadow-[var(--shadow-strong)] lg:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs uppercase tracking-[0.3em] text-white/60">Reader digest</p>
                <h2 className="display-font mt-3 text-3xl leading-tight lg:text-4xl">
                  Get a daily or weekly digest of stories worth your time.
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/75">
                  Digest delivery is a subscriber benefit, managed from your membership hub after you
                  subscribe — choose daily or weekly, or turn it off entirely.
                </p>
              </div>
              <a
                href="/subscribe"
                className="inline-flex shrink-0 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-background)]"
              >
                Subscribe to unlock digests
              </a>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10" id="faq">
          <p className="section-label">Common questions</p>
          <h2 className="display-font mt-4 max-w-2xl text-4xl leading-tight text-[var(--color-ink)] lg:text-5xl">
            Before you subscribe.
          </h2>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {[
              {
                question: "What happens after I use my free monthly reads?",
                answer:
                  "Metered stories you've already opened stay accessible for the rest of that month. New metered stories and any subscriber-only reporting require an active membership."
              },
              {
                question: "How do I pay?",
                answer:
                  "Checkout is handled through Chapa, which supports Ethiopian cards and mobile money. You're redirected to Chapa to complete payment, then brought back here automatically."
              },
              {
                question: "Do I need an account to read free stories?",
                answer:
                  "No — free and metered stories work without signing in. An account is created automatically once your subscription payment is confirmed, so you can sign in to unlock subscriber-only stories."
              },
              {
                question: "Can I change how often I get the digest?",
                answer:
                  "Yes. Once you're subscribed, your membership hub lets you switch between a daily or weekly digest, or turn it off completely."
              }
            ].map((item) => (
              <details
                key={item.question}
                className="group rounded-[1.5rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-soft)] open:shadow-[var(--shadow-strong)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[var(--color-ink)]">
                  {item.question}
                  <span className="shrink-0 text-lg text-[var(--color-accent)] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-[var(--color-ink-muted)]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </PublicSiteShell>
  );
}
