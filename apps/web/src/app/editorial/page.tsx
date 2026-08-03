import { EditorialShell } from "@/components/editorial/editorial-shell";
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
      note: formatStatNote(isFallback, "Showing local preview data", "Live CMS inventory")
    },
    {
      label: "In review",
      value: String(statusCounts.in_review ?? 0),
      note: formatStatNote(isFallback, "API offline or database unavailable", "Awaiting editor action")
    },
    {
      label: "Scheduled",
      value: String(statusCounts.scheduled ?? 0),
      note: formatStatNote(isFallback, "No live publish queue detected", "Stories queued for timed release")
    },
    {
      label: "Featured stories",
      value: String(articles.filter((article) => article.featured || article.pinned).length),
      note: formatStatNote(isFallback, "Preview mode active", "Homepage and section placement")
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

  return (
    <EditorialShell
      eyebrow="Phase 2 CMS"
      title="Editorial operations built for story velocity and control."
      user={session}
    >
      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          The editorial UI is in preview mode because the CMS API is not reachable yet. Start the Nest API and connect the database to see live content here.
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-4">
        {editorialStats.map((stat) => (
          <article key={stat.label} className="rounded-[1.5rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm text-[var(--color-mist)]">{stat.label}</p>
            <p className="mt-4 text-4xl font-semibold">{stat.value}</p>
            <p className="mt-3 text-sm text-[var(--color-gold-soft)]">{stat.note}</p>
          </article>
        ))}
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Workflow</p>
              <h2 className="mt-3 text-2xl font-semibold">Draft to publish pipeline</h2>
            </div>
            <a
              href="/editorial/articles"
              className="rounded-full bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink)]"
            >
              Open article desk
            </a>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {editorialQueue.map((column) => (
              <article key={column.title} className="rounded-[1.5rem] bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-medium">{column.title}</p>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--color-mist)]">
                    {column.count}
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {(column.items.length > 0 ? column.items : ["No stories in this state yet"]).map((item) => (
                    <div key={item} className="rounded-2xl border border-white/8 bg-white/4 p-3 text-sm text-[var(--color-mist)]">
                      {item}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Taxonomy and AI</p>
          <h2 className="mt-3 text-2xl font-semibold">Classification support for editors</h2>

          <div className="mt-6">
            <p className="text-sm text-[var(--color-mist)]">Core categories</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(categories.length > 0
                ? categories.map((category) => category.name)
                : taxonomyHighlights.categories
              ).map((item) => (
                <span key={item} className="rounded-full border border-white/10 px-3 py-2 text-sm text-[var(--color-paper)]">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm text-[var(--color-mist)]">Current AI tag suggestions</p>
            <div className="mt-3 space-y-3">
              {suggestionPool.map((item) => (
                <div key={item} className="rounded-2xl bg-black/20 p-4 text-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </EditorialShell>
  );
}
