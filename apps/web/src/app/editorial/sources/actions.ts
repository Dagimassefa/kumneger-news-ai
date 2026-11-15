"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEditorialToken } from "@/lib/editorial-session";

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

async function authorizedFetch(path: string, init: RequestInit) {
  const token = await getEditorialToken();

  if (!token) {
    redirect("/editorial/login");
  }

  return fetch(`${getApiBaseUrl()}/api/ingestion${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {})
    },
    cache: "no-store"
  });
}

export async function createNewsSource(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const type = String(formData.get("type") ?? "rss");
  const language = String(formData.get("language") ?? "en").trim();
  const trustTier = Number(formData.get("trustTier") ?? 2);

  try {
    const response = await authorizedFetch("/sources", {
      method: "POST",
      body: JSON.stringify({ name, url, type, language, trustTier })
    });

    if (!response.ok) {
      redirect("/editorial/sources?error=create");
    }
  } catch {
    redirect("/editorial/sources?error=offline");
  }

  revalidatePath("/editorial/sources");
  redirect("/editorial/sources?created=1");
}

export async function toggleNewsSourceActive(id: string, active: boolean) {
  try {
    const response = await authorizedFetch(`/sources/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ active })
    });

    if (!response.ok) {
      redirect("/editorial/sources?error=update");
    }
  } catch {
    redirect("/editorial/sources?error=offline");
  }

  revalidatePath("/editorial/sources");
  redirect("/editorial/sources?updated=1");
}

export async function deleteNewsSource(id: string) {
  try {
    const response = await authorizedFetch(`/sources/${id}`, { method: "DELETE" });

    if (!response.ok) {
      redirect("/editorial/sources?error=delete");
    }
  } catch {
    redirect("/editorial/sources?error=offline");
  }

  revalidatePath("/editorial/sources");
  redirect("/editorial/sources?deleted=1");
}

export async function runAllSources() {
  let response: Response;
  try {
    response = await authorizedFetch("/run", { method: "POST" });
  } catch {
    redirect("/editorial/sources?error=offline");
  }

  if (response.status === 409) {
    redirect("/editorial/sources?error=running");
  }

  if (!response.ok) {
    redirect("/editorial/sources?error=run");
  }

  revalidatePath("/editorial/sources");
  revalidatePath("/editorial/review-queue");
  redirect("/editorial/sources?ran=all");
}

export async function runSingleSource(id: string) {
  let response: Response;
  try {
    response = await authorizedFetch(`/sources/${id}/run`, { method: "POST" });
  } catch {
    redirect("/editorial/sources?error=offline");
  }

  if (response.status === 409) {
    redirect("/editorial/sources?error=running");
  }

  if (!response.ok) {
    redirect("/editorial/sources?error=run");
  }

  revalidatePath("/editorial/sources");
  revalidatePath("/editorial/review-queue");
  redirect("/editorial/sources?ran=one");
}

export async function updateAutoPublishThreshold(formData: FormData) {
  const autoPublishThreshold = Number(formData.get("autoPublishThreshold") ?? 75);

  try {
    const response = await authorizedFetch("/settings", {
      method: "PATCH",
      body: JSON.stringify({ autoPublishThreshold })
    });

    if (!response.ok) {
      redirect("/editorial/sources?error=settings");
    }
  } catch {
    redirect("/editorial/sources?error=offline");
  }

  revalidatePath("/editorial/sources");
  redirect("/editorial/sources?updated=settings");
}
