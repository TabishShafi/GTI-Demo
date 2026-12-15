"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionToken } from "@/lib/session";

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const token = await sessionToken();
  if (!token) return "Sign-in is not configured on this server.";
  if (form.get("username") !== process.env.DEMO_USER || form.get("password") !== process.env.DEMO_PASSWORD) {
    return "Incorrect username or password.";
  }
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 12 });
  redirect("/pre-accessioning");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
