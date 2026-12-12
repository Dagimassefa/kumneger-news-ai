"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEditorialToken } from "@/lib/editorial-session";

export type CreateArticleFormState = {
  error: string | null;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220);
}

export async function createEditorialArticle(
  _previousState: CreateArticleFormState,
  formData: FormData
): Promise<CreateArticleFormState> {
  const token = await getEditorialToken();

  if (!token) {
    return { error: "Your editorial session expired. Please sign in again." };
  }

  const headline = String(formData.get("headline") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const authorName = String(formData.get("authorName") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();

  if (!headline || !summary || !content || !authorName) {
    return { error: "Headline, summary, body, and author are required." };
  }

  const payload = {
    headline,
    slug: slugify(rawSlug || headline),
    summary,
    content,
    heroImageUrl: String(formData.get("heroImageUrl") ?? "").trim() || undefined,
    galleryImageUrls: formData
      .getAll("galleryImageUrls")
      .map((value) => String(value).trim())
      .filter(Boolean),
    authorName,
    access: String(formData.get("access") ?? "metered"),
    featured: formData.get("featured") === "on",
    pinned: formData.get("pinned") === "on",
    scheduledFor: String(formData.get("scheduledFor") ?? "").trim() || undefined,
    seoTitle: String(formData.get("seoTitle") ?? "").trim() || undefined,
    seoDescription: String(formData.get("seoDescription") ?? "").trim() || undefined,
    categoryIds: formData.getAll("categoryIds").map((value) => String(value)),
    tagIds: formData.getAll("tagIds").map((value) => String(value)),
    changeSummary: String(formData.get("changeSummary") ?? "").trim() || undefined
  };

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/cms/articles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    });

    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as
        | { message?: string | string[] }
        | null;
      const message = Array.isArray(body?.message)
        ? body?.message[0]
        : body?.message ?? "Unable to create the article right now.";

      return { error: message };
    }
  } catch {
    return { error: "The CMS API is unreachable. Start the backend and try again." };
  }

  revalidatePath("/editorial");
  revalidatePath("/editorial/articles");
  redirect("/editorial/articles?created=1");
}
