const featuredStories = [
  {
    category: "Politics",
    title: "Deep reporting that gives readers context, not just headlines.",
    summary:
      "Build trust with explainers, investigations, and original interviews designed for mobile-first readers across Ethiopia and the diaspora."
  },
  {
    category: "Business",
    title: "A subscription model designed around reader value.",
    summary:
      "Free access stays welcoming, premium access feels worth paying for, and editorial teams keep control of what should remain open."
  },
  {
    category: "Culture",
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
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(228,182,77,0.22),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(148,42,26,0.28),_transparent_32%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-16 px-6 py-8 lg:px-10 lg:py-10">
          <header className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
                Kumneger Media
              </p>
              <h1 className="mt-3 max-w-3xl text-5xl font-semibold leading-tight text-balance lg:text-7xl">
                Journalism with substance for readers who want more than the scroll.
              </h1>
            </div>
            <div className="max-w-sm space-y-4 text-sm leading-7 text-[var(--color-mist)]">
              <p>
                Built for independent reporting, deeper analysis, and a reader-supported future.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
                  href="#subscription"
                >
                  Launch Subscriber Access
                </a>
                <a
                  className="rounded-full border border-[var(--color-gold)]/30 px-5 py-3 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
                  href="/editorial"
                >
                  Open Editorial CMS
                </a>
                <a
                  className="rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/5"
                  href="/stories"
                >
                  Browse Stories
                </a>
                <a
                  className="rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-white transition hover:border-white/40 hover:bg-white/5"
                  href="#roadmap"
                >
                  View Roadmap
                </a>
              </div>
            </div>
          </header>

          <div className="grid gap-10 lg:grid-cols-[1.35fr_0.9fr]">
            <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 backdrop-blur-sm lg:p-8">
              <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-gold)]">
                Reader Experience
              </p>
              <div className="mt-6 grid gap-6 sm:grid-cols-3">
                <article className="rounded-3xl bg-black/25 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Homepage
                  </p>
                  <p className="mt-3 text-xl font-medium">Curated top stories plus personalized slots.</p>
                </article>
                <article className="rounded-3xl bg-black/25 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Paywall
                  </p>
                  <p className="mt-3 text-xl font-medium">Soft meter that converts without punishing loyalty.</p>
                </article>
                <article className="rounded-3xl bg-black/25 p-5">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    CMS
                  </p>
                  <p className="mt-3 text-xl font-medium">Editorial workflow built for speed and control.</p>
                </article>
              </div>
            </div>

            <aside className="rounded-[2rem] border border-[var(--color-gold)]/30 bg-[linear-gradient(180deg,rgba(228,182,77,0.14),rgba(14,18,24,0.9))] p-6 lg:p-8">
              <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-gold)]">
                Mission Fit
              </p>
              <p className="mt-5 text-2xl font-medium leading-tight">
                A modern publishing platform for public-interest media, premium analysis, and loyal community readership.
              </p>
              <ul className="mt-6 space-y-4 text-sm leading-7 text-[var(--color-mist)]">
                {trustPoints.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-2 h-2 w-2 rounded-full bg-[var(--color-gold)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-18 lg:px-10" id="roadmap">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-gold)]">
              What We&apos;re Building
            </p>
            <h2 className="mt-3 text-3xl font-semibold lg:text-5xl">
              The MVP starts with publishing quality and revenue clarity.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-[var(--color-mist)]">
            We&apos;re sequencing the build around editorial operations first, then reader identity, then monetization, so each layer lands on something usable.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {featuredStories.map((story) => (
            <article
              key={story.category}
              className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6"
            >
              <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-rust)]">
                {story.category}
              </p>
              <h3 className="mt-4 text-2xl font-medium leading-tight">{story.title}</h3>
              <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">{story.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[var(--color-panel)]/55" id="subscription">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-18 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-gold)]">
              Subscription Vision
            </p>
            <h2 className="mt-4 text-3xl font-semibold lg:text-5xl">
              Let readers sample freely, then invite them into membership with real value.
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-8 text-[var(--color-mist)]">
              The MVP is designed around a metered model: promotional stories stay open, premium work stays protected, and previously read articles remain accessible after the free quota is exhausted.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-black/20 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                  Preview Plan
                </p>
                <p className="mt-2 text-2xl font-semibold">Digital Member</p>
              </div>
              <p className="text-sm text-[var(--color-mist)]">Monthly or Annual</p>
            </div>
            <div className="space-y-4 py-6 text-sm leading-7 text-[var(--color-mist)]">
              <p>Unlimited premium stories</p>
              <p>Saved reading history with reader consent</p>
              <p>Personalized homepage and newsletter eligibility</p>
              <p>Payment support via Chapa for cards and mobile money</p>
            </div>
            <a
              className="inline-flex rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-paper)]"
              href="mailto:team@kumnegermedia.com"
            >
              Start Subscription Setup
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
