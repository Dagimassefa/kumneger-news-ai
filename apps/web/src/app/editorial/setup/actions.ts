"use server";

import { redirect } from "next/navigation";

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function registerEditorialUser(formData: FormData) {
  const payload = {
    displayName: String(formData.get("displayName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? "").trim(),
    requestedRole: String(formData.get("requestedRole") ?? "").trim()
  };

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    });

  } catch {
    redirect("/editorial/setup?error=offline");
  }
  if (!response.ok) redirect("/editorial/setup?error=register");
  redirect("/editorial/setup?created=user");
}

export async function bootstrapEditorialAdmin(formData: FormData) {
  const payload = {
    displayName: String(formData.get("displayName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? "").trim(),
    bootstrapKey: String(formData.get("bootstrapKey") ?? "").trim()
  };

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/auth/bootstrap-admin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      cache: "no-store"
    });

  } catch {
    redirect("/editorial/setup?error=offline");
  }
  if (!response.ok) redirect("/editorial/setup?error=bootstrap");
  redirect("/editorial/setup?created=admin");
}
