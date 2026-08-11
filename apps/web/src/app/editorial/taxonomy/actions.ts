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
    .slice(0, 140);
}

export async function createCmsCategory(formData: FormData) {
  const token = await getEditorialToken();

  if (!token) {
    redirect("/editorial/login");
  }

  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/cms/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name,
        slug: slugify(slugInput || name),
        description: description || undefined,
        isActive: true
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      redirect("/editorial/taxonomy?error=category");
    }
  } catch {
    redirect("/editorial/taxonomy?error=offline");
  }

  revalidatePath("/editorial");
  revalidatePath("/editorial/taxonomy");
  redirect("/editorial/taxonomy?created=category");
}

export async function createCmsTag(formData: FormData) {
  const token = await getEditorialToken();

  if (!token) {
    redirect("/editorial/login");
  }

  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/cms/tags`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name,
        slug: slugify(slugInput || name)
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      redirect("/editorial/taxonomy?error=tag");
    }
  } catch {
    redirect("/editorial/taxonomy?error=offline");
  }

  revalidatePath("/editorial");
  revalidatePath("/editorial/taxonomy");
  redirect("/editorial/taxonomy?created=tag");
}
