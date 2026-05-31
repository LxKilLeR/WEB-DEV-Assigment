import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { User as SupabaseUser } from "@supabase/supabase-js";

/**
 * Returns the current Supabase auth session or null.
 * Safe to call in Server Components.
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
 * Asserts the user is authenticated.
 * Redirects to /auth/login if not.
 * Use at the top of protected Server Components / Route Handlers.
 */
export async function requireAuth(): Promise<SupabaseUser> {
  const user = await getSession();
  if (!user) redirect("/auth/login");
  return user;
}
