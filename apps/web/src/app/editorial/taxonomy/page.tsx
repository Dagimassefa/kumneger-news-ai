import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getCmsCategories, getCmsTags } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { createCmsCategory, createCmsTag } from "./actions";

function getMessage(created?: string, error?: string) {
  if (created === "category") {
    return "Category created successfully.";
  }

  if (created === "tag") {
    return "Tag created successfully.";
  }

  if (error === "offline") {
    return "The CMS API is offline right now. Start the backend and retry.";
  }

  if (error) {
    return "That taxonomy change could not be saved.";
  }

  return null;
}

export default async function EditorialTaxonomyPage({
  searchParams
}: {
  searchParams?: Promise<{ created?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  const canManage = session.role === "admin" || session.role === "managing_editor";
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const [categoriesResult, tagsResult] = await Promise.all([getCmsCategories(), getCmsTags()]);
  const categories = categoriesResult.data;
  const tags = tagsResult.data;
  const isFallback = categoriesResult.isFallback || tagsResult.isFallback;
  const message = getMessage(resolvedSearchParams?.created, resolvedSearchParams?.error);
  const isError = Boolean(resolvedSearchParams?.error);

  return (
    <EditorialShell
      eyebrow="Taxonomy"
      title="Categories, tags, and editorial placement rules."
      summary="This is where the newsroom defines the filing system writers and editors use while creating articles."
      currentPath="/editorial/taxonomy"
      actions={
        <>
          <a
            href="/editorial/articles/new"
            className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
          >
            New article
          </a>
          <a
            href="/editorial/articles"
            className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Article desk
          </a>
        </>
      }
      user={session}
    >
      {message ? (
        <div
          className={`mb-6 rounded-[1.5rem] px-5 py-4 text-sm ${
            isError
              ? "border border-amber-400/25 bg-amber-300/10 text-[var(--color-paper)]"
              : "border border-emerald-400/25 bg-emerald-300/10 text-[var(--color-paper)]"
          }`}
        >
          {message}
        </div>
      ) : null}

      {isFallback ? (
        <div className="mb-6 rounded-3xl border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          Some taxonomy data could not be loaded. Check the connection and try again.
        </div>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Categories
            </p>
            <div className="mt-4 space-y-3">
              {categories.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl bg-black/20 p-4 text-sm text-[var(--color-paper)]"
                >
                  {item.name}
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Tags</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.map((item) => (
                <span
                  key={item.name}
                  className="rounded-full border border-white/10 px-3 py-2 text-sm text-[var(--color-mist)]"
                >
                  {item.name}
                </span>
              ))}
            </div>
          </article>
        </div>

        {canManage ? <div className="space-y-6">
          <article className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Create category
            </p>
            <form action={createCmsCategory} className="mt-4 space-y-4">
              <label htmlFor="category-name" className="block text-sm font-medium">Category name</label>
              <input
                id="category-name" name="name"
                required
                placeholder="Category name"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="category-slug" className="block text-sm font-medium">Category slug</label>
              <input
                id="category-slug" name="slug"
                placeholder="category-slug"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="category-description" className="block text-sm font-medium">Description</label>
              <textarea
                id="category-description" name="description"
                rows={3}
                placeholder="Short description"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <button
                type="submit"
                className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
              >
                Save category
              </button>
            </form>
          </article>

          <article className="rounded-[1.75rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Create tag
            </p>
            <form action={createCmsTag} className="mt-4 space-y-4">
              <label htmlFor="tag-name" className="block text-sm font-medium">Tag name</label>
              <input
                id="tag-name" name="name"
                required
                placeholder="Tag name"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="tag-slug" className="block text-sm font-medium">Tag slug</label>
              <input
                id="tag-slug" name="slug"
                placeholder="tag-slug"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <button
                type="submit"
                className="rounded-full border border-[var(--color-gold)]/30 px-5 py-3 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
              >
                Save tag
              </button>
            </form>


          </article>
        </div> : null}
      </section>
    </EditorialShell>
  );
}
