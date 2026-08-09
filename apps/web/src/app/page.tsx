import { PublicSiteShell } from "@/components/reader/public-site-shell";

const featuredStories = [
  {
    category: "Editorial craft",
    title: "Deep reporting that gives readers context, not just headlines.",
    summary:
      "Build trust with explainers, investigations, and original interviews designed for mobile-first readers across Ethiopia and the diaspora."
  },
  {
    category: "Membership",
    title: "A subscription model designed around reader value.",
    summary:
      "Free access stays welcoming, premium access feels worth paying for, and editorial teams keep control of what should remain open."
  },
  {
    category: "Publishing system",
    title: "A bilingual publishing stack ready for Amharic and English.",
    summary:
      "The platform foundation is structured for multilingual navigation, section pages, and digest-style storytelling from day one."
  }
];

const trustPoints = [
  "Subscriber-first monetization with metered access",
  "Editorial workflow from draft to review to publish",
  "Recommendation surfaces tuned for relevance and discovery",
  "Fast mobile reading experience for low-bandwidth conditions"
];

export default function HomePage() {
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

        <section className="mx-auto max-w-7xl px-6 py-10 lg:px-10" id="roadmap">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <p className="section-label">What we are building</p>
              <h2 className="display-font mt-4 text-4xl leading-tight text-[var(--color-ink)] lg:text-6xl">
                The product foundation starts with editorial quality and revenue clarity.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[var(--color-ink-muted)]">
              The roadmap prioritizes newsroom operations first, then reader identity, then monetization,
              so every new layer lands on a usable and professional core.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {featuredStories.map((story) => (
              <article
                key={story.category}
                className="rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-7 shadow-[var(--shadow-soft)]"
              >
                <p className="text-xs uppercase tracking-[0.24em] text-[var(--color-accent)]">
                  {story.category}
                </p>
                <h3 className="display-font mt-4 text-3xl leading-tight text-[var(--color-ink)]">
                  {story.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">{story.summary}</p>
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
                href="mailto:team@kumnegermedia.com"
              >
                Start subscription setup
              </a>
            </div>
          </div>
        </section>
      </main>
    </PublicSiteShell>
  );
}
