/**
 * Server-side Supabase client.
 * Uses @supabase/ssr createServerClient() with Next.js cookies().
 * Call inside Server Components, Route Handlers, and Server Actions only.
 */
import { createServerClient } from "@supabase/ssr";
import { type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

export type TypedSupabaseClient = SupabaseClient<Database>;

async function buildClient(key: string): Promise<TypedSupabaseClient> {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // setAll is called from Server Components which can't set cookies.
            // The session will be refreshed via the proxy.ts middleware instead.
          }
        },
      },
    }
  );
}

export function createClient(): Promise<TypedSupabaseClient> {
  return buildClient(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}

/**
 * Service-role client — bypasses RLS.
 * NEVER expose to browser. Only use in server-side admin operations.
 */
export function createServiceClient(): Promise<TypedSupabaseClient> {
  return buildClient(process.env.SUPABASE_SERVICE_ROLE_KEY!);
}
