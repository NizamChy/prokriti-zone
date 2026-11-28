import "server-only";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { supabaseConfigured } from "./supabase/env";
import { sessionClient } from "./supabase/server";

const allowlist = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

export const isAdminEmail = (email: string | undefined | null) =>
  Boolean(email && allowlist().includes(email.toLowerCase()));

/** Returns the signed-in admin's email, or null. Verifies the JWT with Supabase. */
export async function getAdmin(): Promise<string | null> {
  // Auth is per request; this also keeps Supabase's internal Date.now() out of prerendering.
  await connection();
  if (!supabaseConfigured) return null;
  const supabase = await sessionClient();
  const { data } = await supabase.auth.getClaims();
  const email = data?.claims?.email as string | undefined;
  return isAdminEmail(email) ? email! : null;
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<string> {
  const email = await getAdmin();
  if (!email) redirect("/admin/login");
  return email;
}
