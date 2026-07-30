# Lovable Boilerplate

The agency's standardized starting line for every client project, built on **Lovable's current stack**: TanStack Start (SSR) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Auth, Database, Storage).

Seed it into a Lovable-created repo, swap the brand palette, point it at a fresh Supabase project, and you have a working client site in minutes.

---

## What's included

| Feature | Where | Notes |
| --- | --- | --- |
| Standard routes | `src/routes/` | `/`, `/about`, `/services`, `/contact`, `/login`, `/admin` + 404 (TanStack file-based routing) |
| Centralized brand theming | `src/styles/theme.css` | Every color is a CSS variable — rebrand in one file |
| Supabase client | `src/lib/supabase.ts` | Typed helpers for the standard tables |
| Standard schema + RLS | `supabase/migrations/0001_init.sql` | `services`, `testimonials`, `site_settings`, `contact_messages`, `public-images` bucket |
| Auth guard | `src/components/AuthGuard.tsx` | Redirects anonymous visitors from `/admin` to `/login` |
| WebP image compression | `src/lib/imageCompression.ts` | Client-side resize + WebP encode before upload (zero dependencies) |
| Upload widget | `src/components/ImageUploader.tsx` | Drop-in component using the compression pipeline |
| Admin CRUD dashboard | `src/components/admin/` | Tabbed `/admin` dashboard: services, testimonials, business info, lead inbox — clients edit content, never code |
| Lovable seeding script | `new-client.sh` | One command to push this boilerplate into a Lovable-created repo |

---

## New client checklist (~10 minutes)

### 1. Create the Lovable project & repo

Lovable cannot import an existing GitHub repo on standard plans — it creates a **new** repo when you connect a project. Use the two-way sync instead:

1. **In Lovable**: create a new project → **Project settings → Git → GitHub → Connect**. Lovable creates a repo, e.g. `client-acme`.
2. **Seed it with this boilerplate** — from a local clone of the master boilerplate repo:

   ```bash
   ./new-client.sh client-acme
   ```

   (Or manually: clone the boilerplate, `rm -rf .git && git init -b main`, commit, point `origin` at the new repo, `git push --force origin main`.)
3. **Back in Lovable**: hit "Update preview" or refresh — the boilerplate syncs in. Ensure Lovable's active synced branch is `main`.

### 2. Create the Supabase project
1. [supabase.com](https://supabase.com) → **New project** (one per client) — or use Lovable's built-in Supabase/Cloud integration.
2. **SQL Editor** → paste and run `supabase/migrations/0001_init.sql`.
3. (Optional) run `supabase/seed.sql` for placeholder content.
4. **Authentication → Users → Add user** → create the client's admin login. Disable public sign-ups under **Authentication → Providers** if the site has no user registration.

### 3. Wire up the credentials
**Recommended (survives Lovable Publish):** paste the client's two values into the `FALLBACK_` constants at the top of **`src/lib/supabase.ts`**. These are public (publishable) credentials — safe to commit in a client repo; RLS protects the data. Lovable's production Publish does **not** read the gitignored `.env`, so code fallbacks are the reliable path.

For local dev you can also use env vars:

```bash
cp .env.example .env    # paste Project URL + publishable (anon) key
pnpm install
pnpm dev                # http://localhost:3000
```

Env vars used (public, safe for the client bundle — RLS protects the data):

```
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_... (or legacy eyJ... anon key)
```

### 4. Swap the brand palette (the 10-second rebrand)
Open **`src/styles/theme.css`** and replace the HSL values:

```css
:root {
  --brand: 222 74% 45%;    /* ← client primary color */
  --accent: 32 95% 52%;    /* ← client accent color  */
  --radius: 0.5rem;        /* ← sharper or rounder corners */
  --font-heading: "Inter", sans-serif;
}
```

Values are HSL triplets **without** the `hsl()` wrapper (Tailwind v4 maps them via `@theme inline` in `src/styles.css`, so opacity modifiers like `bg-brand/50` keep working). Convert hex → HSL at [hslpicker.com](https://hslpicker.com) — or just prompt Lovable: *"Set --brand in src/styles/theme.css to the HSL of #16a34a."* No component files ever need to change.

### 5. Replace content
- Business name/logo + footer: `src/routes/__root.tsx` (Header/Footer live here)
- Hero copy: `src/routes/index.tsx`
- About copy/stats: `src/routes/about.tsx`
- Real services & testimonials: use the **`/admin` dashboard** (sign in with the client's admin user) — or edit rows in Supabase Table Editor. The site reads them live.

---

## Standard database schema

| Table | Public access | Authenticated access | Purpose |
| --- | --- | --- | --- |
| `services` | read | full CRUD | Service cards on `/` and `/services` |
| `testimonials` | read | full CRUD | Social proof on `/` |
| `site_settings` | read | full CRUD | Key/value: phone, email, address, socials |
| `contact_messages` | insert only | read + delete | `/contact` form inbox, shown in `/admin` |
| `public-images` (Storage) | read | insert/update/delete | All site imagery, WebP-compressed on upload |

Row Level Security is enabled on every table — the anon key can never read contact messages or write content.

## Routing (TanStack Start)

Routes are file-based in `src/routes/`. The route tree (`src/routeTree.gen.ts`) is auto-generated — run `pnpm generate-routes` after adding files (the dev server also regenerates it automatically).

| File | Path |
| --- | --- |
| `src/routes/index.tsx` | `/` |
| `src/routes/about.tsx` | `/about` |
| `src/routes/services.tsx` | `/services` |
| `src/routes/contact.tsx` | `/contact` |
| `src/routes/login.tsx` | `/login` |
| `src/routes/admin.tsx` | `/admin` (protected, `ssr: false`) |

## Auth guard

`/admin` wraps its content in `AuthGuard`, which shows a spinner while the Supabase session restores, redirects anonymous users to `/login`, and renders the dashboard once a session exists. The route sets `ssr: false` since auth state lives client-side.

To protect another route:

```tsx
export const Route = createFileRoute('/private')({
  ssr: false,
  component: () => (
    <AuthGuard>
      <PrivateContent />
    </AuthGuard>
  ),
})
```

## Image compression pipeline

All uploads go through `compressToWebP()` before hitting Supabase Storage: resizes so the longest edge ≤ **1600 px** (never upscales), re-encodes as **WebP at quality 0.8**, handles EXIF rotation, zero external dependencies.

```ts
import { compressAndUpload } from '../lib/imageCompression'
const { publicUrl } = await compressAndUpload(file, 'services')
```

Or use the ready-made `<ImageUploader folder="services" onUploaded={...} />` (see it live on `/admin`).

## Scripts

| Command | Action |
| --- | --- |
| `pnpm dev` | Dev server at `http://localhost:3000` |
| `pnpm build` | Production build (SSR server + client) to `dist/` |
| `pnpm generate-routes` | Regenerate the route tree after adding route files |
| `pnpm preview` | Preview the production build |
