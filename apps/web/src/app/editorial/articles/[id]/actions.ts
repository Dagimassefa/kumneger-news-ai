"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEditorialToken } from "@/lib/editorial-session";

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

export async function updateEditorialArticle(articleId: string, formData: FormData) {
  const token = await getEditorialToken();

  if (!token) {
    redirect("/editorial/login");
  }

  const headline = String(formData.get("headline") ?? "").trim();

  const payload = {
    headline,
    slug: slugify(String(formData.get("slug") ?? "").trim() || headline),
    summary: String(formData.get("summary") ?? "").trim(),
    content: String(formData.get("content") ?? "").trim(),
    // null (not undefined) so removing the cover image actually clears it.
    heroImageUrl: String(formData.get("heroImageUrl") ?? "").trim() || null,
    galleryImageUrls: formData
      .getAll("galleryImageUrls")
      .map((value) => String(value).trim())
      .filter(Boolean),
    authorName: String(formData.get("authorName") ?? "").trim(),
    access: String(formData.get("access") ?? "").trim(),
    featured: formData.get("featured") === "on",
    pinned: formData.get("pinned") === "on",
    scheduledFor: String(formData.get("scheduledFor") ?? "").trim() || null,
    seoTitle: String(formData.get("seoTitle") ?? "").trim() || undefined,
    seoDescription: String(formData.get("seoDescription") ?? "").trim() || undefined,
    categoryIds: formData.getAll("categoryIds").map((value) => String(value)),
    tagIds: formData.getAll("tagIds").map((value) => String(value)),
    changeSummary: String(formData.get("changeSummary") ?? "").trim() || undefined
  };

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/cms/articles/${encodeURIComponent(articleId)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    });

    if (!response.ok) {
      redirect(`/editorial/articles/${articleId}?error=update`);
    }
  } catch {
    redirect(`/editorial/articles/${articleId}?error=offline`);
  }

  revalidatePath("/editorial");
  revalidatePath("/editorial/articles");
  revalidatePath(`/editorial/articles/${articleId}`);
  redirect(`/editorial/articles/${articleId}?updated=1`);
}

export async function changeEditorialArticleStatus(articleId: string, formData: FormData) {
  const token = await getEditorialToken();

  if (!token) {
    redirect("/editorial/login");
  }

  const action = String(formData.get("action") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const scheduledFor = String(formData.get("scheduledFor") ?? "").trim();

  const endpointMap: Record<string, string> = {
    submit_review: "submit-review",
    schedule: "schedule",
    publish: "publish",
    unpublish: "unpublish"
  };

  const endpoint = endpointMap[action];

  if (!endpoint) {
    redirect(`/editorial/articles/${articleId}?error=workflow`);
  }

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/api/cms/articles/${encodeURIComponent(articleId)}/${endpoint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          note: note || undefined,
          scheduledFor: scheduledFor || undefined
        }),
        cache: "no-store"
      }
    );

    if (!response.ok) {
      redirect(`/editorial/articles/${articleId}?error=workflow`);
    }
  } catch {
    redirect(`/editorial/articles/${articleId}?error=offline`);
  }

  revalidatePath("/editorial");
  revalidatePath("/editorial/articles");
  revalidatePath(`/editorial/articles/${articleId}`);
  redirect(`/editorial/articles/${articleId}?workflow=1`);
}
