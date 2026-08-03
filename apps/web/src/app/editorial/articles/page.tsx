import { EditorialShell } from "@/components/editorial/editorial-shell";
import { StatusBadge } from "@/components/editorial/status-badge";
import { formatCmsLabel, getCmsArticles } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { editorialArticles } from "@/lib/editorial-demo-data";

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long"
  }).format(new Date(value));
}

export default async function EditorialArticlesPage({
  searchParams
}: {
  searchParams?: Promise<{ search?: string }>;
}) {
  const session = await requireEditorialSession();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const search = resolvedSearchParams?.search?.trim();
  const { data: liveArticles, isFallback } = await getCmsArticles(search);
  const articles =
    liveArticles.length > 0
      ? liveArticles.map((article) => ({
          id: article.id,
          headline: article.headline,
          status: article.status,
          access: article.access,
          author: article.authorName,
          updatedAt: formatUpdatedAt(article.updatedAt),
          tags: article.tags.map((tag) => tag.name),
          category: article.categories[0]?.name ?? "Unassigned",
          featured: article.featured || article.pinned
        }))
      : editorialArticles;

  return (
    <EditorialShell
      eyebrow="Article Desk"
      title="Manage drafts, reviews, scheduling, and premium flags."
      user={session}
    >
      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Live article reads are not available yet, so this table is showing preview content. Once the API and database are up, this page will hydrate from `/api/cms/articles`.
        </div>
      ) : null}

      <section className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-6">
        <div className="flex flex-col gap-4 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Article inventory</p>
            <h2 className="mt-3 text-2xl font-semibold">All stories</h2>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-[var(--color-mist)]">
            <span className="rounded-full border border-white/10 px-4 py-2">
              {search ? `Search: ${search}` : "Search by headline, tag, or author"}
            </span>
            <span className="rounded-full border border-white/10 px-4 py-2">Filter by status or access</span>
            <span className="rounded-full border border-white/10 px-4 py-2">Feature and pin controls</span>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full border-separate border-spacing-y-3 text-left text-sm">
            <thead className="text-[var(--color-mist)]">
              <tr>
                <th className="pb-3 font-medium">Headline</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Access</th>
                <th className="pb-3 font-medium">Author</th>
                <th className="pb-3 font-medium">Category</th>
                <th className="pb-3 font-medium">Tags</th>
                <th className="pb-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {editorialArticles.map((article) => (
                <tr key={article.id} className="bg-black/20">
                  <td className="rounded-l-3xl px-4 py-4">
                    <div>
                      <p className="font-medium text-[var(--color-paper)]">{article.headline}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                        {article.featured ? "Featured placement enabled" : "Standard placement"}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge tone={article.status}>{formatCmsLabel(article.status)}</StatusBadge>
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge tone={article.access}>{formatCmsLabel(article.access)}</StatusBadge>
                  </td>
                  <td className="px-4 py-4 text-[var(--color-mist)]">{article.author}</td>
                  <td className="px-4 py-4 text-[var(--color-mist)]">{article.category}</td>
                  <td className="px-4 py-4 text-[var(--color-mist)]">{article.tags.join(", ")}</td>
                  <td className="rounded-r-3xl px-4 py-4 text-[var(--color-mist)]">{article.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </EditorialShell>
  );
}
