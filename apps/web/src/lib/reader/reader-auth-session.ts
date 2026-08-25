import { cookies } from "next/headers";

export const READER_AUTH_COOKIE = "km_reader_session";

export type ReaderAccount = {
  id: string;
  email: string;
  displayName: string;
  lastLoginAt: string | null;
  createdAt: string;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function getReaderAuthToken() {
  const cookieStore = await cookies();
  return cookieStore.get(READER_AUTH_COOKIE)?.value ?? null;
}

export async function getReaderAccount(): Promise<ReaderAccount | null> {
  const token = await getReaderAuthToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/reader/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as ReaderAccount;
  } catch {
    return null;
  }
}
