import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getCmsCategories, getCmsTags } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { taxonomyHighlights } from "@/lib/editorial-demo-data";

export default async function EditorialTaxonomyPage() {
  const session = await requireEditorialSession();
  const [categoriesResult, tagsResult] = await Promise.all([getCmsCategories(), getCmsTags()]);
  const categories =
    categoriesResult.data.length > 0 ? categoriesResult.data : taxonomyHighlights.categories.map((name) => ({ name }));
  const tags = tagsResult.data.length > 0 ? tagsResult.data : taxonomyHighlights.tags.map((name) => ({ name }));
  const isFallback = categoriesResult.isFallback && tagsResult.isFallback;

  return (
    <EditorialShell
      eyebrow="Taxonomy"
      title="Categories, tags, and editorial placement rules."
      currentPath="/editorial/taxonomy"
      user={session}
    >
      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Taxonomy is showing preview values because the live CMS endpoints are not reachable yet.
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Categories</p>
          <div className="mt-4 space-y-3">
            {categories.map((item) => (
              <div key={item.name} className="rounded-2xl bg-black/20 p-4 text-sm text-[var(--color-paper)]">
                {item.name}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Tags</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((item) => (
              <span key={item.name} className="rounded-full border border-white/10 px-3 py-2 text-sm text-[var(--color-mist)]">
                {item.name}
              </span>
            ))}
          </div>
        </article>

        <article className="rounded-[1.75rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">AI Suggestions</p>
          <div className="mt-4 space-y-3">
            {taxonomyHighlights.aiSuggestions.map((item) => (
              <div key={item} className="rounded-2xl bg-black/20 p-4 text-sm">
                {item}
              </div>
            ))}
          </div>
        </article>
      </section>
    </EditorialShell>
  );
}
