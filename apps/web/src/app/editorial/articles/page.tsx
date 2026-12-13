import { EditorialShell } from "@/components/editorial/editorial-shell";
import { StatusBadge } from "@/components/editorial/status-badge";
import { formatCmsLabel, getCmsArticles } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long"
  }).format(new Date(value));
}

function formatPublishedAt(value: string | null) {
  if (!value) {
    return "Not published";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default async function EditorialArticlesPage({
  searchParams
}: {
  searchParams?: Promise<{ search?: string; updated?: string; created?: string; page?: string }>;
}) {
  const session = await requireEditorialSession();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const search = resolvedSearchParams?.search?.trim();
  const showCreated = resolvedSearchParams?.created === "1";
  const showUpdated = resolvedSearchParams?.updated === "1";
  const { data: liveArticles, isFallback } = await getCmsArticles(search);
  const articles =
    liveArticles.map((article) => ({
          id: article.id,
          headline: article.headline,
          status: article.status,
          access: article.access,
          author: article.authorName,
          updatedAt: formatUpdatedAt(article.updatedAt),
          published: formatPublishedAt(article.publishedAt),
          tags: article.tags.map((tag) => tag.name),
          category: article.categories[0]?.name ?? "Unassigned",
          featured: article.featured || article.pinned
        }));

  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil(articles.length / pageSize));
  const requestedPage = Number(resolvedSearchParams?.page ?? 1);
  const page = Number.isInteger(requestedPage) ? Math.min(totalPages, Math.max(1, requestedPage)) : 1;
  const pageArticles = articles.slice((page - 1) * pageSize, page * pageSize);
  const pageHref = (number: number) => {
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    query.set("page", String(number));
    return `/editorial/articles?${query.toString()}`;
  };

  return (
    <EditorialShell
      eyebrow="Article Desk"
      title="Manage drafts, reviews, scheduling, and premium flags."
      summary="This is the operating desk for stories. Open any article to edit it, move it through workflow, or update placement and access."
      currentPath="/editorial/articles"
      actions={
        <>
          <a
            href="/editorial/articles/new"
            className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
          >
            New article
          </a>
          <a
            href="/editorial/taxonomy"
            className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Manage taxonomy
          </a>
        </>
      }
      user={session}
    >
      {showCreated ? (
        <div className="mb-6 rounded-[1.5rem] border border-emerald-400/25 bg-emerald-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          Article draft created successfully.
        </div>
      ) : null}

      {showUpdated ? (
        <div className="mb-6 rounded-[1.5rem] border border-emerald-400/25 bg-emerald-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          Article updated successfully.
        </div>
      ) : null}

      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Articles could not be loaded. Check your connection and try again.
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
            <span className="rounded-full border border-white/10 px-4 py-2">Open any row to edit and publish</span>
            <span className="rounded-full border border-white/10 px-4 py-2">Create in /editorial/articles/new</span>
          </div>
        </div>

        <form action="/editorial/articles" className="mt-6 flex flex-wrap items-end gap-3">
          <div><label htmlFor="article-search" className="mb-2 block text-sm">Search articles</label><input id="article-search" name="search" defaultValue={search} className="min-h-11 rounded-md border border-white/30 bg-black/20 px-3 text-white" /></div>
          <button type="submit" className="min-h-11 rounded-md bg-white px-4 text-sm font-semibold text-gray-900">Search</button>
          {search ? <a href="/editorial/articles" className="py-3 text-sm underline">Clear search</a> : null}
        </form>
        {!isFallback && articles.length === 0 ? <p className="mt-6 text-sm text-[var(--color-mist)]">{search ? "No articles match your search." : "No articles yet."}</p> : null}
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
                <th className="pb-3 font-medium">Published</th>
                <th className="pb-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {pageArticles.map((article) => (
                <tr key={article.id} className="bg-black/20">
                  <td className="rounded-l-3xl px-4 py-4">
                    <div>
                      <a
                        href={`/editorial/articles/${article.id}`}
                        className="font-medium text-[var(--color-paper)] underline-offset-4 transition hover:text-[var(--color-gold-soft)] hover:underline"
                      >
                        {article.headline}
                      </a>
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
                  <td className="px-4 py-4 text-[var(--color-mist)]">{article.published}</td>
                  <td className="rounded-r-3xl px-4 py-4 text-[var(--color-mist)]">{article.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {articles.length > pageSize ? <nav aria-label="Article pages" className="mt-5 flex flex-wrap items-center gap-4 text-sm"><span>Page {page} of {totalPages} ({articles.length} articles)</span>{page > 1 ? <a className="underline" href={pageHref(page - 1)}>Previous</a> : null}{page < totalPages ? <a className="underline" href={pageHref(page + 1)}>Next</a> : null}</nav> : null}
      </section>
    </EditorialShell>
  );
}
