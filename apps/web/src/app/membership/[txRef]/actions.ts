"use server";

import { revalidatePath } from "next/cache";

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function updateDigestPreferenceAction(
  txRef: string,
  _previousState: { error?: string; success?: string },
  formData: FormData
) {
  const digestOptIn = String(formData.get("digestOptIn") ?? "") === "true";
  const digestFrequency = String(formData.get("digestFrequency") ?? "weekly");

  try {
    const response = await fetch(
      `${getApiBaseUrl()}/api/growth/subscriptions/${encodeURIComponent(txRef)}/digest`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          digestOptIn,
          digestFrequency
        })
      }
    );

    if (!response.ok) {
      return { error: "Unable to update digest preferences." };
    }

    revalidatePath(`/membership/${txRef}`);
    return { success: "Digest preferences updated." };
  } catch {
    return { error: "Growth service is unreachable." };
  }
}

export async function generateReferralCodeAction(txRef: string) {
  await fetch(
    `${getApiBaseUrl()}/api/growth/subscriptions/${encodeURIComponent(txRef)}/referral-code`,
    {
      method: "POST"
    }
  );

  revalidatePath(`/membership/${txRef}`);
}
