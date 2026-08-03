import { cookies } from "next/headers";

export const READER_KEY_COOKIE = "km_reader_key";

function createReaderKey() {
  return `reader_${crypto.randomUUID()}`;
}

export async function getOrCreateReaderKey() {
  const cookieStore = await cookies();
  const existingKey = cookieStore.get(READER_KEY_COOKIE)?.value;

  if (existingKey) {
    return existingKey;
  }

  const readerKey = createReaderKey();
  cookieStore.set(READER_KEY_COOKIE, readerKey, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365
  });

  return readerKey;
}
