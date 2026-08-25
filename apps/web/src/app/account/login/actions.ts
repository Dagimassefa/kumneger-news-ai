"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { READER_AUTH_COOKIE } from "@/lib/reader/reader-auth-session";

type LoginState = {
  error?: string;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function readerLogin(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/stories");

  let accessToken: string;

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/reader/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store"
    });

    const result = (await response.json().catch(() => null)) as
      | { accessToken?: string; message?: string | string[] }
      | null;

    if (!response.ok || !result?.accessToken) {
      const errorMessage = Array.isArray(result?.message) ? result.message[0] : result?.message;
      return {
        error: errorMessage ?? "Email or password is incorrect."
      };
    }

    accessToken = result.accessToken;
  } catch {
    return {
      error: "The reader service is unreachable. Make sure the API is running."
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(READER_AUTH_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/"
  });

  redirect(redirectTo || "/stories");
}

export async function readerLogout() {
  const cookieStore = await cookies();
  cookieStore.delete(READER_AUTH_COOKIE);
  redirect("/stories");
}
