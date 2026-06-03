import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { User as SupabaseUser } from "@supabase/supabase-js";

/**
 * Returns the current Supabase auth session or null.
 * Safe to call in Server Components.
 * Deduplicated per request by Supabase/Next client internally.
 */
export async function getSession() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

/**
 * Asserts the user is authenticated for Server Components.
 * Redirects to /auth/login if not.
 * Use at the top of protected Server Components / Layouts.
 */
export async function requireAuth(): Promise<SupabaseUser> {
  const user = await getSession();
  if (!user) redirect("/auth/login");
  return user;
}

/**
 * Asserts the user is authenticated for API Route Handlers.
 * Throws a catchable UNAUTHORIZED error instead of redirecting.
 */
export async function apiRequireAuth(): Promise<SupabaseUser> {
  const user = await getSession();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
