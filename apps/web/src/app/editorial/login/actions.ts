"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EDITORIAL_SESSION_COOKIE } from "@/lib/editorial-session";

type LoginFormState = {
  error?: string;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function loginEditorialUser(
  _previousState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return {
      error: "Email and password are required."
    };
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store"
    });

    if (!response.ok) {
      const errorPayload = (await response.json().catch(() => null)) as
        | { message?: string | string[] }
        | null;
      const message = Array.isArray(errorPayload?.message)
        ? errorPayload.message[0]
        : errorPayload?.message;

      return {
        error: message ?? "Unable to sign in with those credentials."
      };
    }

    const payload = (await response.json()) as { accessToken: string };
    const cookieStore = await cookies();

    cookieStore.set(EDITORIAL_SESSION_COOKIE, payload.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12
    });
  } catch {
    return {
      error: "The auth service is unreachable. Make sure the API is running."
    };
  }

  redirect("/editorial");
}
