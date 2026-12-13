import { EditorialDashboardShell } from "@/components/editorial/editorial-dashboard-shell";
import { StatusBadge } from "@/components/editorial/status-badge";
import { getCmsArticles } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";

export default async function EditorialDashboardPage() {
  const session = await requireEditorialSession();
  const { data: articles, isFallback } = await getCmsArticles();
  const counts = [
    { label: "Articles", value: articles.length },
    { label: "Published", value: articles.filter(item => item.status === "published").length },
    { label: "Drafts", value: articles.filter(item => item.status === "draft").length },
    { label: "In review", value: articles.filter(item => item.status === "in_review").length }
  ];
  const recent = [...articles].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).slice(0, 6);
  return <EditorialDashboardShell eyebrow="Overview" title="Dashboard" summary="A view of your newsroom's articles and workflow." user={session} currentPath="/editorial" actions={<a href="/editorial/articles/new" className="rounded-md bg-[#b30d05] px-4 py-3 text-sm font-semibold text-white hover:bg-[#920a04]">New article</a>}>
    {isFallback ? <p role="status" className="rounded-md border border-white/20 p-4 text-sm">Articles could not be loaded. Check the connection and try again.</p> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{counts.map(item => <div key={item.label} className="rounded-md border border-white/15 p-5"><p className="text-sm text-[var(--color-mist)]">{item.label}</p><p className="mt-2 text-3xl font-semibold">{item.value}</p></div>)}</div>
      <section className="mt-8"><div className="flex items-center justify-between gap-4 border-b border-white/15 pb-3"><h2 className="text-lg font-semibold">Recently updated</h2><a href="/editorial/articles" className="text-sm underline">View all</a></div>{recent.length ? <ul className="divide-y divide-white/10">{recent.map(article => <li key={article.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><a className="font-medium hover:underline" href={`/editorial/articles/${article.id}`}>{article.headline}</a><StatusBadge tone={article.status}>{article.status.replaceAll("_", " ")}</StatusBadge></li>)}</ul> : <p className="py-6 text-sm text-[var(--color-mist)]">No articles yet. Create an article to get started.</p>}</section>
    </>}
  </EditorialDashboardShell>;
}
