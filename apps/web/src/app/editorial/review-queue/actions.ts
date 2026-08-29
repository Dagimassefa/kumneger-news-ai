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

export async function approveReviewQueueItem(articleId: string) {
  try {
    const response = await authorizedFetch(`/review-queue/${articleId}/approve`, { method: "POST" });

    if (!response.ok) {
      redirect("/editorial/review-queue?error=approve");
    }
  } catch {
    redirect("/editorial/review-queue?error=offline");
  }

  revalidatePath("/editorial/review-queue");
  redirect("/editorial/review-queue?approved=1");
}

export async function rejectReviewQueueItem(articleId: string) {
  try {
    const response = await authorizedFetch(`/review-queue/${articleId}/reject`, { method: "POST" });

    if (!response.ok) {
      redirect("/editorial/review-queue?error=reject");
    }
  } catch {
    redirect("/editorial/review-queue?error=offline");
  }

  revalidatePath("/editorial/review-queue");
  redirect("/editorial/review-queue?rejected=1");
}
