"use client";

import { useActionState, useEffect, useState } from "react";
import { ImageUploader } from "@/components/editorial/image-uploader";
import { GalleryUploader } from "@/components/editorial/gallery-uploader";
import type { CmsCategory, CmsTag } from "@/lib/cms-api";
import { createEditorialArticle, type CreateArticleFormState } from "./actions";

const initialState: CreateArticleFormState = {
  error: null
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220);
}

function FieldLabel({ children, htmlFor }: { children: React.ReactNode; htmlFor: string }) {
  return <label htmlFor={htmlFor} className="text-sm font-medium text-[var(--color-paper)]">{children}</label>;
}

export function NewArticleForm({
  authorName,
  categories,
  tags
}: {
  authorName: string;
  categories: CmsCategory[];
  tags: CmsTag[];
}) {
  const [state, formAction, pending] = useActionState(createEditorialArticle, initialState);
  const [slugEdited, setSlugEdited] = useState(false);
  const [slug, setSlug] = useState("");
  const [dirty, setDirty] = useState(false);
  useEffect(() => { if (state.error) setDirty(true); }, [state.error]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <form action={formAction} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="space-y-6 rounded-[1.8rem] border border-white/10 bg-[rgba(14,19,23,0.7)] p-6">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <FieldLabel htmlFor="new-headline">Headline</FieldLabel>
            <input
              id="new-headline" name="headline"
              required
              onChange={(event) => {
                if (!slugEdited) {
                  setSlug(slugify(event.target.value));
                }
              }}
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              placeholder="Enter the story headline"
            />
          </div>

          <div>
            <FieldLabel htmlFor="new-slug">Slug</FieldLabel>
            <input
              id="new-slug" name="slug"
              value={slug}
              onChange={(event) => {
                setSlugEdited(true);
                setSlug(event.target.value);
              }}
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              placeholder="story-slug"
            />
          </div>

          <div>
            <FieldLabel htmlFor="new-authorName">Author</FieldLabel>
            <input
              id="new-authorName" name="authorName"
              required
              defaultValue={authorName}
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
            />
          </div>

          <div>
            <FieldLabel htmlFor="new-access">Access</FieldLabel>
            <select
              id="new-access" name="access"
              defaultValue="metered"
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
            >
              <option value="metered">Metered</option>
              <option value="free">Free</option>
              <option value="subscriber_only">Subscriber only</option>
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="new-scheduledFor">Schedule publish time</FieldLabel>
            <input
              type="datetime-local"
              id="new-scheduledFor" name="scheduledFor"
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
            />
          </div>

          <div className="md:col-span-2">
            <FieldLabel htmlFor="new-summary">Summary</FieldLabel>
            <textarea
              id="new-summary" name="summary"
              required
              rows={4}
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              placeholder="Write a concise standfirst or dek"
            />
          </div>

          <div className="md:col-span-2">
            <FieldLabel htmlFor="new-content">Body</FieldLabel>
            <textarea
              id="new-content" name="content"
              required
              rows={14}
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm leading-7 text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              placeholder="Write the article body here"
            />
          </div>

          <div className="md:col-span-2">
            <ImageUploader name="heroImageUrl" label="Cover image" />
          </div>

          <div className="md:col-span-2">
            <GalleryUploader name="galleryImageUrls" label="More images (gallery)" />
          </div>

          <div>
            <FieldLabel htmlFor="new-seoTitle">SEO title</FieldLabel>
            <input
              id="new-seoTitle" name="seoTitle"
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
            />
          </div>

          <div>
            <FieldLabel htmlFor="new-changeSummary">Change summary</FieldLabel>
            <input
              id="new-changeSummary" name="changeSummary"
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              placeholder="Initial draft"
            />
          </div>

          <div className="md:col-span-2">
            <FieldLabel htmlFor="new-seoDescription">SEO description</FieldLabel>
            <textarea
              id="new-seoDescription" name="seoDescription"
              rows={3}
              className="mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
            />
          </div>
        </div>

        {state.error ? (
          <div className="rounded-[1rem] border border-amber-400/25 bg-amber-300/10 px-4 py-3 text-sm text-[var(--color-paper)]">
            {state.error}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {pending ? "Creating draft..." : "Create article"}
          </button>
          <a
            href="/editorial/articles"
            className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
          >
            Back to article desk
          </a>
        </div>
      </section>

      <aside className="space-y-6">
        <section className="rounded-[1.8rem] border border-white/10 bg-[rgba(14,19,23,0.7)] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Placement</p>
          <div className="mt-4 space-y-3">
            <label className="flex items-center gap-3 rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm text-[var(--color-paper)]">
              <input type="checkbox" name="featured" className="h-4 w-4 accent-[var(--color-gold)]" />
              Feature on high-visibility surfaces
            </label>
            <label className="flex items-center gap-3 rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm text-[var(--color-paper)]">
              <input type="checkbox" name="pinned" className="h-4 w-4 accent-[var(--color-gold)]" />
              Pin in editorial queues
            </label>
          </div>
        </section>

        <section className="rounded-[1.8rem] border border-white/10 bg-[rgba(14,19,23,0.7)] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Categories</p>
          <div className="mt-4 space-y-3">
            {categories.length > 0 ? (
              categories.map((category) => (
                <label
                  key={category.id}
                  className="flex items-start gap-3 rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm text-[var(--color-paper)]"
                >
                  <input
                    type="checkbox"
                    name="categoryIds"
                    value={category.id}
                    className="mt-1 h-4 w-4 accent-[var(--color-gold)]"
                  />
                  <span>{category.name}</span>
                </label>
              ))
            ) : (
              <p className="text-sm leading-6 text-[var(--color-mist)]">
                No live categories yet. Create them in taxonomy first, then come back here.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-[1.8rem] border border-white/10 bg-[rgba(14,19,23,0.7)] p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Tags</p>
          <div className="mt-4 max-h-[24rem] space-y-3 overflow-auto pr-1">
            {tags.length > 0 ? (
              tags.map((tag) => (
                <label
                  key={tag.id}
                  className="flex items-start gap-3 rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm text-[var(--color-paper)]"
                >
                  <input type="checkbox" name="tagIds" value={tag.id} className="mt-1 h-4 w-4 accent-[var(--color-gold)]" />
                  <span>{tag.name}</span>
                </label>
              ))
            ) : (
              <p className="text-sm leading-6 text-[var(--color-mist)]">
                No live tags yet. You can still save the draft and add tags later.
              </p>
            )}
          </div>
        </section>
      </aside>
    </form>
  );
}
