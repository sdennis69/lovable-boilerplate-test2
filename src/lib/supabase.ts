import { createClient } from "@supabase/supabase-js";

/**
 * Initialized Supabase client.
 *
 * Expects two env vars (see .env.example):
 *   VITE_SUPABASE_URL
 *   VITE_SUPABASE_ANON_KEY
 *
 * The client assumes the standard agency schema defined in
 * supabase/migrations/0001_init.sql:
 *   - services       (public read)
 *   - testimonials   (public read)
 *   - site_settings  (public read, key/value)
 *   - contact_messages (public insert only)
 *   - storage bucket "public-images" (public read, authenticated write)
 */

/**
 * Per-client fallbacks — REQUIRED new-client setup step.
 * Paste the client's Supabase values here so production builds work even
 * when env vars are unavailable (e.g. Lovable Publish ignores .env).
 * These are PUBLIC (publishable) credentials — safe to commit in a client
 * repo; Row Level Security is what protects the data.
 */
const FALLBACK_SUPABASE_URL = ""; // e.g. "https://xxxx.supabase.co"
const FALLBACK_SUPABASE_ANON_KEY = ""; // e.g. "sb_publishable_..."

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ||
  FALLBACK_SUPABASE_URL;
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  FALLBACK_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loudly during development so misconfiguration is obvious.
  console.warn(
    "[supabase] Missing Supabase credentials. Either set VITE_SUPABASE_URL / " +
      "VITE_SUPABASE_ANON_KEY in .env, or paste the client's values into the " +
      "FALLBACK_ constants in src/lib/supabase.ts (recommended for Lovable Publish)."
  );
}

/**
 * IMPORTANT: never fall back to a localhost URL here. A production page that
 * fetches localhost triggers Chrome's scary "access other apps and services
 * on this device" local-network permission prompt for visitors. With the
 * unresolvable placeholder below, misconfigured builds fail cleanly instead
 * (pages render their empty states and log the warning above).
 */
export const supabase = createClient(
  supabaseUrl || "https://credentials-not-configured.invalid",
  supabaseAnonKey || "public-anon-key-placeholder"
);

/** Name of the public image bucket every client project uses. */
export const IMAGE_BUCKET = "public-images";

/* ---------- Standard table row types ---------- */

export interface Service {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  price_label: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  author_role: string | null;
  quote: string;
  rating: number | null;
  avatar_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface SiteSetting {
  key: string;
  value: string;
  updated_at: string;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  created_at?: string;
}

/* ---------- Typed convenience queries ---------- */

export async function fetchServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Service[];
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Testimonial[];
}

export async function fetchSiteSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase.from("site_settings").select("key, value");
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
}

export async function submitContactMessage(msg: ContactMessage): Promise<void> {
  const { error } = await supabase.from("contact_messages").insert(msg);
  if (error) throw error;
}
