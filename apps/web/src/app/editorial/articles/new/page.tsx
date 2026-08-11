import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getCmsCategories, getCmsTags } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { NewArticleForm } from "./new-article-form";

export default async function NewEditorialArticlePage() {
  const session = await requireEditorialSession();
  const [categoriesResult, tagsResult] = await Promise.all([getCmsCategories(), getCmsTags()]);

  return (
    <EditorialShell
      eyebrow="Authoring"
      title="Create and route a new story draft."
      summary="This is the actual article creation screen. Draft here, assign taxonomy, choose access, and send the story into the editorial workflow."
      currentPath="/editorial/articles/new"
      user={session}
      actions={
        <>
          <a
            href="/editorial/articles"
            className="rounded-full border border-white/12 px-4 py-2 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Article desk
          </a>
          <a
            href="/editorial/taxonomy"
            className="rounded-full border border-white/12 px-4 py-2 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Manage taxonomy
          </a>
        </>
      }
    >
      {categoriesResult.isFallback && tagsResult.isFallback ? (
        <div className="mb-6 rounded-[1.5rem] border border-[var(--color-gold)]/25 bg-[rgba(228,182,77,0.08)] px-5 py-4 text-sm text-[var(--color-mist)]">
          The CMS is currently using fallback taxonomy data. Start the backend if you want live categories and tags while creating this article.
        </div>
      ) : null}

      <NewArticleForm
        authorName={session.displayName}
        categories={categoriesResult.data}
        tags={tagsResult.data}
      />
    </EditorialShell>
  );
}
