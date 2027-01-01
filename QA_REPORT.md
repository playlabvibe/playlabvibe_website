# PlayLab Vibe — QA Report

## Summary

All build, TypeScript, unit test, security static scan, logo integrity, and HTTP preview checks **passed**. Live Chrome visual/interactive QA and live Supabase end-to-end CRUD testing are clearly documented below as pending external environment setup.

---

## Verified Checks (Passed)

### 1. TypeScript & Production Build
- `npx tsc -b --noEmit`: **PASS** (0 errors, strict mode enabled).
- `npm run build`: **PASS** (built in 5.87s, **0 chunk-size warnings**).
- Code splitting verified:
  - `index-43B04Tn3.js`: `464.89 kB` (`145.02 kB` gzip) — public entry after splitting Markdown/sanitization helpers out of `utils.ts` into `src/lib/markdown.ts`.
  - `vendor-react`: `53.08 kB` (`18.73 kB` gzip).
  - `vendor-motion`: `127.50 kB` (`42.07 kB` gzip).
  - `vendor-supabase`: `229.85 kB` (`60.70 kB` gzip).
  - `ArticleContent` (lazy `/blog/:slug` & preview): `264.55 kB` (`84.04 kB` gzip).
  - `vendor-tiptap` (lazy `/admin/blog/:id` only): `406.02 kB` (`130.99 kB` gzip).
  - All admin routes (`/admin`, `/admin/projects`, `/admin/blog`, `/admin/services`, `/admin/messages`, `/admin/settings`) are lazy-loaded.

### 2. Automated Test Suite (`npm test` — Vitest)
- **4 test files passed, 13/13 tests passed** in 2.04s:
  - `src/test/utils.test.ts` (5 tests): `slugify`, `calculateReadingTime`, `sanitizeHtml` XSS stripping, `sanitizeUrl`, Markdown ↔ HTML round-trip.
  - `src/test/theme-logo.test.tsx` (1 test): `ThemeContext` Light / Dark / System resolution, `localStorage` persistence, `data-theme` DOM update, and automatic logo asset swap between `playlab-vibe-light-bg.png` and `playlab-vibe-dark-bg.png`.
  - `src/test/contact-schema.test.ts` (3 tests): Zod validation for valid submissions, invalid/short fields, and honeypot rejection.
  - `src/test/migrations.test.ts` (4 tests): Verifies RLS is enabled on all 7 tables, `public.is_admin()` helper + `prevent_role_escalation()` trigger exist, `contact_messages` has no public `SELECT` policy, and all 3 storage buckets (`project-images`, `blog-images`, `site-assets`) enforce admin-only writes.

### 3. Security Static Checks
- Secret scan (`grep -rnE "service_role|SUPABASE_SERVICE|eyJhbGciOi" src/ public/`): **NO SECRETS FOUND**.
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are referenced in client code (`src/lib/supabase.ts`).
- `DOMPurify` sanitizes Markdown-to-HTML output before `dangerouslySetInnerHTML`.
- External and image URLs pass `sanitizeUrl()` allowing only `http:`, `https:`, `mailto:`, relative `/`, or `#`.
- `contact_messages` includes Zod validation, a hidden honeypot field, a 30-second client-side submission cooldown, and DB-level `CHECK` constraints + insert-only RLS (`is_read = FALSE AND is_archived = FALSE`).

### 4. Asset & Logo Integrity
- Original supplied files in `Logo/` are untouched and copied verbatim to `public/logos/` and `public/favicon/`.
- SHA-1 checksums verified identical:
  - Light logo: `a9e9b78a44e62e744f64f902c44d9fb8bb504cd5`
  - Dark logo: `54d7c0b7cb26b2ffcedbde7d9c01cb6fece3ba42`

### 5. Preview Server HTTP Smoke Checks (`vite preview --port 4173`)
All routes and static assets returned **HTTP 200** with expected MIME types:
- `/` (`text/html`), `/projects`, `/services`, `/about`, `/blog`, `/contact`, `/admin`, `/admin/login`
- `/logos/playlab-vibe-light-bg.png` (`image/png`), `/logos/playlab-vibe-dark-bg.png` (`image/png`)
- `/favicon/favicon-light.png` (`image/png`), `/favicon/favicon-dark.png` (`image/png`)
- `/robots.txt` (`text/plain`), `/sitemap.xml` (`text/xml`)

---

## Pending / Not Run (Environment-Blocked)

1. **Live Chrome DevTools Visual & Responsive QA** (1440px / 768px / 375px, visual inspection of logo framing, theme toggle in browser, mobile drawer, console errors):
   - **Reason**: Chrome remote debugging was not enabled in this environment (`DevToolsActivePort` not found at `/Users/lymeng/Library/Application Support/Google/Chrome/DevToolsActivePort`), and neither `playwright` nor `lighthouse` CLI is installed globally.
   - **How to run**: Open Chrome with remote debugging enabled (`chrome://inspect/#remote-debugging`), run `npm run preview`, and verify all routes, Light/Dark/System logo rendering, mobile drawer, and Lighthouse scores.

2. **Live Supabase End-to-End CRUD & Auth / RLS Testing**:
   - **Reason**: No Supabase project URL/key or `.env` was provided, and the `supabase` CLI is not installed locally.
   - **How to verify after connecting Supabase**:
     1. Apply `supabase/migrations/20270101000000_initial_schema.sql`, `20270101000001_storage_buckets.sql`, and `supabase/seed.sql`.
     2. Create an admin user and promote via `UPDATE public.profiles SET role = 'admin' WHERE id = '...'`.
     3. Test anonymous reads (published only), anonymous `contact_messages` insert (verify anonymous `SELECT` is rejected by RLS), admin login, CRUD on projects/blog/services, Tiptap image upload, Markdown import/export, message management, and site settings persistence.
