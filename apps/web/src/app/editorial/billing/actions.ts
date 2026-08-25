"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEditorialToken } from "@/lib/editorial-session";

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function overrideSubscriptionStatus(formData: FormData) {
  const token = await getEditorialToken();

  if (!token) {
    redirect("/editorial/login");
  }

  const subscriptionId = String(formData.get("subscriptionId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const returnPath = String(formData.get("returnPath") ?? "/editorial/billing").trim();

  let succeeded = false;

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/api/billing/subscriptions/${encodeURIComponent(subscriptionId)}/override`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          notes: notes || undefined
        }),
        cache: "no-store"
      }
    );

    succeeded = response.ok;
  } catch {
    redirect(`${returnPath}?error=offline`);
  }

  if (!succeeded) {
    redirect(`${returnPath}?error=override`);
  }

  revalidatePath("/editorial/billing");
  revalidatePath(returnPath);
  redirect(`${returnPath}?updated=1`);
}
