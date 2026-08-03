"use server";

import { redirect } from "next/navigation";

type CheckoutState = {
  error?: string;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function createCheckoutSession(
  _previousState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const payload = {
    planCode: String(formData.get("planCode") ?? ""),
    firstName: String(formData.get("firstName") ?? "").trim(),
    lastName: String(formData.get("lastName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    phoneNumber: String(formData.get("phoneNumber") ?? "").trim(),
    referralCode: String(formData.get("referralCode") ?? "").trim()
  };

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/billing/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    });

    const result = (await response.json().catch(() => null)) as
      | { checkoutUrl?: string; message?: string | string[] }
      | null;

    if (!response.ok || !result?.checkoutUrl) {
      const errorMessage = Array.isArray(result?.message)
        ? result.message[0]
        : result?.message;
      return {
        error: errorMessage ?? "Unable to start checkout right now."
      };
    }

    redirect(result.checkoutUrl);
  } catch {
    return {
      error: "Billing service is unreachable. Make sure the API is running."
    };
  }
}
