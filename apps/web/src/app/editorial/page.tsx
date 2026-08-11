import { EditorialDashboardShell } from "@/components/editorial/editorial-dashboard-shell";
import {
  formatCmsLabel,
  getCmsArticles,
  getCmsCategories,
  getCmsOverview,
  getCmsTags
} from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { taxonomyHighlights } from "@/lib/editorial-demo-data";

function formatStatNote(isFallback: boolean, fallbackNote: string, liveNote: string) {
  return isFallback ? fallbackNote : liveNote;
}

export default async function EditorialDashboardPage() {
  const session = await requireEditorialSession();
  const [overviewResult, articlesResult, categoriesResult, tagsResult] = await Promise.all([
    getCmsOverview(),
    getCmsArticles(),
    getCmsCategories(),
    getCmsTags()
  ]);

  const articles = articlesResult.data;
  const categories = categoriesResult.data;
  const tags = tagsResult.data;
  const workflow = overviewResult.data.workflow;
  const isFallback =
    overviewResult.isFallback &&
    articlesResult.isFallback &&
    categoriesResult.isFallback &&
    tagsResult.isFallback;

  const statusCounts = workflow.reduce<Record<string, number>>((accumulator, status) => {
    accumulator[status] = articles.filter((article) => article.status === status).length;
    return accumulator;
  }, {});

  const editorialStats = [
    {
      label: "Total articles",
      value: String(articles.length),
      note: formatStatNote(isFallback, "Showing local preview data", "Live CMS inventory"),
      accent: "Library"
    },
    {
      label: "In review",
      value: String(statusCounts.in_review ?? 0),
      note: formatStatNote(isFallback, "API offline or database unavailable", "Awaiting editor action"),
      accent: "Review"
    },
    {
      label: "Scheduled",
      value: String(statusCounts.scheduled ?? 0),
      note: formatStatNote(isFallback, "No live publish queue detected", "Stories queued for timed release"),
      accent: "Queue"
    },
    {
      label: "Featured stories",
      value: String(articles.filter((article) => article.featured || article.pinned).length),
      note: formatStatNote(isFallback, "Preview mode active", "Homepage and section placement"),
      accent: "Homepage"
    }
  ];

  const editorialQueue =
    workflow.length > 0
      ? workflow.map((status) => ({
          title: formatCmsLabel(status),
          count: statusCounts[status] ?? 0,
          items: articles
            .filter((article) => article.status === status)
            .slice(0, 2)
            .map((article) => article.headline)
        }))
      : [
          {
            title: "Draft",
            count: 0,
            items: ["Connect the API and create the first article"]
          }
        ];

  const suggestionPool =
    tags.slice(0, 3).map((tag) => tag.name) || taxonomyHighlights.aiSuggestions;

  const recentlyUpdated = articles
    .slice()
    .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt))
    .slice(0, 4)
    .map((article) => ({
      id: article.id,
      headline: article.headline,
      status: formatCmsLabel(article.status),
      updatedAt: new Date(article.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
      })
    }));

  const dashboardSignals = [
    {
      label: "Workflow states",
      value: String(workflow.length || 1)
    },
    {
      label: "Categories",
      value: String(categories.length || taxonomyHighlights.categories.length)
    },
    {
      label: "Tag suggestions",
      value: String(suggestionPool.length)
    }
  ];

  return (
    <EditorialDashboardShell
      eyebrow="Phase 2 CMS"
      title="Editorial operations built for story velocity and control."
      currentPath="/editorial"
      user={session}
    >
      {isFallback ? (
        <div className="mb-6 rounded-[1.5rem] border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          The editorial UI is in preview mode because the CMS API is not reachable yet. Start the Nest API and connect the database to see live content here.
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[rgba(17,24,28,0.68)] p-7 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
                  Newsroom overview
                </p>
                <h2 className="mt-3 text-3xl font-semibold">Today&apos;s editorial snapshot</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-mist)]">
                  Keep the operation readable at a glance with clearer status counts, publish
                  pressure, and homepage placement signals.
                </p>
              </div>
              <a
                href="/editorial/articles"
                className="inline-flex rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
              >
                Open article desk
              </a>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {dashboardSignals.map((signal) => (
                <div
                  key={signal.label}
                  className="rounded-[1.3rem] border border-white/8 bg-black/14 px-4 py-4"
                >
                  <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-mist)]">
                    {signal.label}
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-[var(--color-paper)]">
                    {signal.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,rgba(200,139,74,0.18),rgba(21,28,33,0.92))] p-7 shadow-[var(--shadow-soft)]">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Recent activity</p>
          <div className="mt-5 space-y-3">
            {(recentlyUpdated.length > 0
              ? recentlyUpdated
              : [{ id: "empty", headline: "No article activity yet", status: "Waiting", updatedAt: "Today" }]
            ).map((item) => (
              <div key={item.id} className="rounded-[1.25rem] border border-white/10 bg-black/15 p-4">
                <p className="text-sm font-medium text-[var(--color-paper)]">{item.headline}</p>
                <div className="mt-2 flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[var(--color-mist)]">
                  <span>{item.status}</span>
                  <span>{item.updatedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-4">
        {editorialStats.map((stat) => (
          <article
            key={stat.label}
            className="rounded-[1.6rem] border border-white/10 bg-[rgba(17,24,28,0.78)] p-6 shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm uppercase tracking-[0.08em] text-[var(--color-mist)]">{stat.label}</p>
              <span className="rounded-full border border-white/8 bg-white/4 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[var(--color-gold-soft)]">
                {stat.accent}
              </span>
            </div>
            <p className="mt-4 text-5xl font-semibold leading-none text-[var(--color-paper)]">{stat.value}</p>
            <p className="mt-3 text-sm leading-6 text-[var(--color-gold-soft)]">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[rgba(17,24,28,0.78)] p-6 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Workflow</p>
              <h2 className="mt-3 text-2xl font-semibold">Draft to publish pipeline</h2>
            </div>
            <div className="rounded-full border border-white/10 px-4 py-2 text-sm text-[var(--color-mist)]">
              {articles.length} active records
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {editorialQueue.map((column) => (
              <article key={column.title} className="rounded-[1.5rem] border border-white/8 bg-black/18 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-medium capitalize">{column.title}</p>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--color-mist)]">
                    {column.count}
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {(column.items.length > 0 ? column.items : ["No stories in this state yet"]).map((item) => (
                    <div
                      key={item}
                      className="rounded-2xl border border-white/8 bg-white/4 p-3 text-sm leading-6 text-[var(--color-mist)]"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(200,139,74,0.18),rgba(21,28,33,0.95))] p-6 shadow-[var(--shadow-soft)]">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Taxonomy and AI</p>
          <h2 className="mt-3 text-2xl font-semibold">Classification support for editors</h2>

          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-black/12 p-4">
            <p className="text-sm text-[var(--color-mist)]">Core categories</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(categories.length > 0
                ? categories.map((category) => category.name)
                : taxonomyHighlights.categories
              ).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-black/12 px-3 py-2 text-sm text-[var(--color-paper)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-black/12 p-4">
            <p className="text-sm text-[var(--color-mist)]">Current AI tag suggestions</p>
            <div className="mt-3 space-y-3">
              {suggestionPool.map((item) => (
                <div key={item} className="rounded-2xl border border-white/8 bg-black/16 p-4 text-sm text-[var(--color-paper)]">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </EditorialDashboardShell>
  );
}
