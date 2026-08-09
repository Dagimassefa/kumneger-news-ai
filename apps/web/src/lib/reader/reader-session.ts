import { cookies } from "next/headers";

export const READER_KEY_COOKIE = "km_reader_key";

export function createReaderKey() {
  return `reader_${crypto.randomUUID()}`;
}

export async function getReaderKey() {
  const cookieStore = await cookies();
  return cookieStore.get(READER_KEY_COOKIE)?.value ?? createReaderKey();
}
