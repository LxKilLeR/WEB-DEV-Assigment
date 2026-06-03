"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Schemas

const SignInSchema = z.object({
  email: z.email({ error: "Please enter a valid email address." }),
  password: z.string().min(6, { error: "Password must be at least 6 characters." }),
});

const SignUpSchema = SignInSchema.extend({
  name: z.string().min(2, { error: "Name must be at least 2 characters." }).max(100),
});

export type AuthFormState = {
  errors?: Record<string, string[]>;
  message?: string;
} | null;

// Redirect Helper

async function getRedirectUrl(): Promise<string> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) {
    return `${siteUrl}/auth/callback`;
  }
  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return `${protocol}://${host}/auth/callback`;
}

// Actions

export async function signIn(
  _: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = SignInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { message: "Invalid email or password." };
  }

  redirect("/");
}

export async function signUp(
  _: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = SignUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const redirectUrl = await getRedirectUrl();
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
      emailRedirectTo: redirectUrl,
    },
  });

  if (error) {
    return { message: error.message };
  }

  return { message: "Check your email to confirm your account." };
}

export async function signInWithGoogle() {
  const redirectUrl = await getRedirectUrl();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: redirectUrl,
    },
  });

  if (error || !data.url) return;
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}
