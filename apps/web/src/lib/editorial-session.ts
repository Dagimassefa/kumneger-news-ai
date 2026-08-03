import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const EDITORIAL_SESSION_COOKIE = "km_editor_session";

export type EditorialSessionUser = {
  id: string;
  displayName: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function getEditorialToken() {
  const cookieStore = await cookies();
  return cookieStore.get(EDITORIAL_SESSION_COOKIE)?.value ?? null;
}

export async function getEditorialSession() {
  const token = await getEditorialToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as EditorialSessionUser;
  } catch {
    return null;
  }
}

export async function requireEditorialSession() {
  const session = await getEditorialSession();

  if (!session) {
    redirect("/editorial/login");
  }

  return session;
}
