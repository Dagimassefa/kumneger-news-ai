"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getApiBaseUrl, newsroomLocalToIso } from "@/lib/ads-api";
import { getEditorialToken } from "@/lib/editorial-session";

function readAdForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    imageUrl: String(formData.get("imageUrl") ?? "").trim(),
    targetUrl: String(formData.get("targetUrl") ?? "").trim(),
    isActive: formData.get("isActive") === "on",
    sortOrder: Number.parseInt(String(formData.get("sortOrder") ?? "0"), 10) || 0,
    startsAt: newsroomLocalToIso(String(formData.get("startsAt") ?? "")),
    endsAt: newsroomLocalToIso(String(formData.get("endsAt") ?? ""))
  };
}

async function callAdsApi(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) {
  const token = await getEditorialToken();
  if (!token) {
    redirect("/editorial/login");
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/cms/ads${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store"
    });
  } catch {
    redirect("/editorial/ads?error=offline");
  }

  if (response.status === 403) {
    redirect("/editorial/ads?error=forbidden");
  }
  if (!response.ok) {
    redirect("/editorial/ads?error=invalid");
  }

  revalidatePath("/editorial/ads");
  revalidatePath("/stories/[slug]", "page");
}

export async function createAd(formData: FormData) {
  const ad = readAdForm(formData);
  if (!ad.title || !ad.imageUrl || !ad.targetUrl) {
    redirect("/editorial/ads?error=missing");
  }
  await callAdsApi("", "POST", ad);
  redirect("/editorial/ads?saved=created");
}

export async function updateAd(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const ad = readAdForm(formData);
  if (!id || !ad.title || !ad.imageUrl || !ad.targetUrl) {
    redirect("/editorial/ads?error=missing");
  }
  await callAdsApi(`/${encodeURIComponent(id)}`, "PATCH", ad);
  redirect("/editorial/ads?saved=updated");
}

export async function setAdActive(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("isActive") === "true";
  await callAdsApi(`/${encodeURIComponent(id)}`, "PATCH", { isActive });
  redirect(`/editorial/ads?saved=${isActive ? "resumed" : "paused"}`);
}

export async function deleteAd(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  await callAdsApi(`/${encodeURIComponent(id)}`, "DELETE");
  redirect("/editorial/ads?saved=deleted");
}
