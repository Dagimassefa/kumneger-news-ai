import { notFound } from "next/navigation";
import { CredibilityPanel } from "@/components/editorial/credibility-panel";
import { EditorialShell } from "@/components/editorial/editorial-shell";
import { ImageUploader } from "@/components/editorial/image-uploader";
import { GalleryUploader } from "@/components/editorial/gallery-uploader";
import { formatCmsLabel, getCmsArticle, getCmsCategories, getCmsTags } from "@/lib/cms-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { changeEditorialArticleStatus, updateEditorialArticle } from "./actions";

function formatDate(value: string | null) {
  if (!value) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export default async function EditorialArticleDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ updated?: string; workflow?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  const { id } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const [articleResult, categoriesResult, tagsResult] = await Promise.all([
    getCmsArticle(id),
    getCmsCategories(),
    getCmsTags()
  ]);

  if (!articleResult.data) {
    notFound();
  }

  const article = articleResult.data;
  const selectedCategoryIds = new Set(article.categories.map((item) => item.id));
  const selectedTagIds = new Set(article.tags.map((item) => item.id));
  const saveAction = updateEditorialArticle.bind(null, article.id);
  const workflowAction = changeEditorialArticleStatus.bind(null, article.id);

  return (
    <EditorialShell
      eyebrow="Article Detail"
      title={article.headline}
      summary="Edit the article, update placement and access, and move it through review, scheduling, and publishing."
      currentPath="/editorial/articles"
      actions={
        <>
          <a
            href="/editorial/articles"
            className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Back to desk
          </a>
          <a
            href="/editorial/articles/new"
            className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
          >
            New article
          </a>
        </>
      }
      user={session}
    >
      {resolvedSearchParams?.updated === "1" ? (
        <div className="mb-6 rounded-[1.5rem] border border-emerald-400/25 bg-emerald-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          Article updated successfully.
        </div>
      ) : null}

      {resolvedSearchParams?.workflow === "1" ? (
        <div className="mb-6 rounded-[1.5rem] border border-emerald-400/25 bg-emerald-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          Workflow action completed successfully.
        </div>
      ) : null}

      {resolvedSearchParams?.error ? (
        <div className="mb-6 rounded-[1.5rem] border border-amber-400/25 bg-amber-300/10 px-5 py-4 text-sm text-[var(--color-paper)]">
          That action could not be completed. Check your role permissions and API availability.
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <form
          action={saveAction}
          className="space-y-6 rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-6"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label htmlFor="edit-headline" className="text-sm font-medium">Headline</label>
              <input
                id="edit-headline" name="headline"
                defaultValue={article.headline}
                required
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div>
              <label htmlFor="edit-slug" className="text-sm font-medium">Slug</label>
              <input
                id="edit-slug" name="slug"
                defaultValue={article.slug}
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div>
              <label htmlFor="edit-authorName" className="text-sm font-medium">Author</label>
              <input
                id="edit-authorName" name="authorName"
                defaultValue={article.authorName}
                required
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div>
              <label htmlFor="edit-access" className="text-sm font-medium">Access</label>
              <select
                id="edit-access" name="access"
                defaultValue={article.access}
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              >
                <option value="metered">Metered</option>
                <option value="free">Free</option>
                <option value="subscriber_only">Subscriber only</option>
              </select>
            </div>
            <div>
              <label htmlFor="edit-scheduledFor" className="text-sm font-medium">Scheduled for</label>
              <input
                type="datetime-local"
                id="edit-scheduledFor" name="scheduledFor"
                defaultValue={article.scheduledFor ? article.scheduledFor.slice(0, 16) : ""}
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="edit-summary" className="text-sm font-medium">Summary</label>
              <textarea
                id="edit-summary" name="summary"
                rows={4}
                defaultValue={article.summary}
                required
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="edit-content" className="text-sm font-medium">Content</label>
              <textarea
                id="edit-content" name="content"
                rows={14}
                defaultValue={article.content}
                required
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm leading-7 outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div className="md:col-span-2">
              <ImageUploader
                name="heroImageUrl"
                label="Cover image"
                defaultValue={article.heroImageUrl}
              />
            </div>
            <div className="md:col-span-2">
              <GalleryUploader
                name="galleryImageUrls"
                label="More images (gallery)"
                defaultValue={article.galleryImageUrls}
              />
            </div>
            <div>
              <label htmlFor="edit-seoTitle" className="text-sm font-medium">SEO title</label>
              <input
                id="edit-seoTitle" name="seoTitle"
                defaultValue={article.seoTitle ?? ""}
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div>
              <label htmlFor="edit-changeSummary" className="text-sm font-medium">Change summary</label>
              <input
                id="edit-changeSummary" name="changeSummary"
                placeholder="What changed?"
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="edit-seoDescription" className="text-sm font-medium">SEO description</label>
              <textarea
                id="edit-seoDescription" name="seoDescription"
                rows={3}
                defaultValue={article.seoDescription ?? ""}
                className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 outline-none transition focus:border-[var(--color-gold)]/40"
              />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                Categories
              </p>
              <div className="mt-3 space-y-3">
                {categoriesResult.data.map((category) => (
                  <label
                    key={category.id}
                    className="flex items-start gap-3 rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      name="categoryIds"
                      value={category.id}
                      defaultChecked={selectedCategoryIds.has(category.id)}
                      className="mt-1 h-4 w-4 accent-[var(--color-gold)]"
                    />
                    <span>{category.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                Tags
              </p>
              <div className="mt-3 max-h-80 space-y-3 overflow-auto pr-1">
                {tagsResult.data.map((tag) => (
                  <label
                    key={tag.id}
                    className="flex items-start gap-3 rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      name="tagIds"
                      value={tag.id}
                      defaultChecked={selectedTagIds.has(tag.id)}
                      className="mt-1 h-4 w-4 accent-[var(--color-gold)]"
                    />
                    <span>{tag.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-3 rounded-full border border-white/10 px-4 py-3 text-sm">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={article.featured}
                className="h-4 w-4 accent-[var(--color-gold)]"
              />
              Featured
            </label>
            <label className="flex items-center gap-3 rounded-full border border-white/10 px-4 py-3 text-sm">
              <input
                type="checkbox"
                name="pinned"
                defaultChecked={article.pinned}
                className="h-4 w-4 accent-[var(--color-gold)]"
              />
              Pinned
            </label>
            <button
              type="submit"
              className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
            >
              Save article
            </button>
          </div>
        </form>

        <div className="space-y-6">
          {article.originSource || article.factCheckReport ? (
            <CredibilityPanel
              origin={
                article.originSource
                  ? {
                      sourceName: article.originSource.name,
                      sourceUrl: article.originSourceUrl,
                      language: article.originSource.language,
                      publishedAt: article.sourcePublishedAt
                    }
                  : null
              }
              factCheck={article.factCheckReport}
            />
          ) : null}

          <section className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Workflow</p>
            <div className="mt-4 space-y-3 text-sm text-[var(--color-mist)]">
              <div className="rounded-[1rem] border border-white/8 bg-black/16 p-4">
                Current status: {formatCmsLabel(article.status)}
              </div>
              <div className="rounded-[1rem] border border-white/8 bg-black/16 p-4">
                Version: {article.version}
              </div>
              <div className="rounded-[1rem] border border-white/8 bg-black/16 p-4">
                Scheduled: {formatDate(article.scheduledFor)}
              </div>
              <div className="rounded-[1rem] border border-white/8 bg-black/16 p-4">
                Published: {formatDate(article.publishedAt)}
              </div>
              {article.sourcePublishedAt ? (
                <div className="rounded-[1rem] border border-white/8 bg-black/16 p-4">
                  Originally posted by source: {formatDate(article.sourcePublishedAt)}
                </div>
              ) : null}
            </div>

            <form action={workflowAction} className="mt-5 space-y-3">
              <label htmlFor="workflow-note" className="block text-sm font-medium">Workflow note</label>
              <textarea
                id="workflow-note" name="note"
                rows={3}
                placeholder="Workflow note"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <label htmlFor="workflow-scheduled-for" className="block text-sm font-medium">Schedule publication</label>
              <input
                id="workflow-scheduled-for" type="datetime-local"
                name="scheduledFor"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  name="action"
                  value="submit_review"
                  className="rounded-full border border-white/12 px-4 py-2 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
                >
                  Submit review
                </button>
                <button
                  type="submit"
                  name="action"
                  value="schedule"
                  className="rounded-full border border-white/12 px-4 py-2 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
                >
                  Schedule
                </button>
                <button
                  type="submit"
                  name="action"
                  value="publish"
                  className="rounded-full bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
                >
                  Publish
                </button>
                <button
                  type="submit"
                  name="action"
                  value="unpublish"
                  className="rounded-full border border-amber-400/25 px-4 py-2 text-sm text-[var(--color-paper)] transition hover:bg-amber-300/10"
                >
                  Unpublish
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Revision history
            </p>
            <div className="mt-4 space-y-3">
              {(article.revisions ?? []).slice(0, 6).map((revision) => (
                <div key={revision.id} className="rounded-[1rem] border border-white/10 bg-black/16 p-4">
                  <p className="text-sm font-medium text-[var(--color-paper)]">
                    {revision.changeSummary ?? "Revision recorded"}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--color-gold-soft)]">
                    {revision.editedByName} | {formatCmsLabel(revision.status)} |{" "}
                    {formatDate(revision.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </EditorialShell>
  );
}
