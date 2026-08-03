"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EDITORIAL_SESSION_COOKIE } from "@/lib/editorial-session";

export async function logoutEditorialUser() {
  const cookieStore = await cookies();
  cookieStore.delete(EDITORIAL_SESSION_COOKIE);
  redirect("/editorial/login");
}
