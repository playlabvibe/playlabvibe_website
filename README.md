# PlayLab Vibe — Startup Website & Admin Dashboard

A modern, minimal, production-ready startup website and Supabase-powered content management dashboard for **PlayLab Vibe**.

Built with **React 19 + Vite + TypeScript + Tailwind CSS v4 + Framer Motion + shadcn/ui + Tiptap + Supabase**.

---

## Features

### Public Website
- **Brand Design System**: Minimalist black & white palette with `#00E5A0` emerald accent, reusable `.grid-pattern`, `.dot-pattern`, and `.diagonal-pattern` backgrounds, and Plus Jakarta Sans / Inter / JetBrains Mono typography.
- **Zero-FOUC Theme System**: Supports **Light**, **Dark**, and **System** modes persisted in `localStorage`, updating CSS variables, background patterns, and the supplied PlayLab Vibe logo automatically.
- **React Frame + Motion Components**:
  - Adapted **React Frame Navbar 01** (sticky rounded header, centered nav, active dot indicator, Theme Switcher, mobile drawer).
  - Adapted **React Frame Footer Premium / Footer 1** (theme-aware logo, availability pill, dynamic social links, contact details, navigation columns).
  - Adapted **React Frame Noise Background** with `IntersectionObserver` pausing and `prefers-reduced-motion` support.
  - Subtle **Spotlight** (Aceternity-style), **BorderBeam** (Magic UI-style), **Magnetic** (React Bits-style), and desktop-only **CustomCursor**.
- **Pages**:
  - `/` — Homepage (Hero, Featured Projects, Services, About, Why Choose Us, CTA).
  - `/projects` & `/projects/:slug` — Filterable portfolio with category/search/featured filters and detailed project pages with screenshots lightbox.
  - `/services` — Dynamic services with features, technologies, benefits, and direct contact links.
  - `/about` — Company intro, mission, vision, engineering philosophy, toolbox, and working process (no invented stats or testimonials).
  - `/blog` & `/blog/:slug` — Paginated blog with search, categories, tags, Table of Contents, syntax-highlighted code blocks with copy button, social sharing, and Article JSON-LD SEO metadata.
  - `/contact` — Zod-validated contact form with honeypot spam check, client-side rate-limit cooldown, and private Supabase storage.
  - `*` — Custom 404 page.

### Admin Dashboard (`/admin`)
- **Supabase Auth Protection**: Email/password login, password reset flow, session persistence, and strict database-backed `admin` role verification.
- **Overview**: Real Supabase counts (projects, published projects, blog posts, published posts, messages, unread count), recent submissions, and recent activity feed.
- **Projects CRUD**: Create, edit, delete, publish/unpublish, feature toggle, thumbnail & multi-screenshot uploads (`project-images` bucket), tech tags, problem/solution/features editor.
- **Blog CRUD + Tiptap Editor**: Full open-source Tiptap rich-text editor (H1–H3, bold, italic, lists, blockquotes, links, image upload to `blog-images`, inline code, `lowlight` syntax-highlighted code blocks, tables, undo/redo), bidirectional Markdown import/export, live preview, local autosave, categories manager, tags, and SEO fields.
- **Services CRUD**: Add, edit, delete, publish/unpublish, icon picker, and display order controls.
- **Contact Messages**: Inbox / Unread / Archived tabs, full message viewer, mark read/unread, archive/restore, delete.
- **Site Settings**: Tabbed management for General, Logos (`site-assets` bucket), Homepage copy, Social links, SEO defaults, and Footer content.

---

## Project Structure

```text
PlayLab Vibe/
├── Logo/                              # Original supplied logo files (preserved verbatim)
└── PlayLab Vibe Website/              # Application root
    ├── public/
    │   ├── favicon/                   # Light & dark theme favicons
    │   ├── logos/                     # Unmodified copied logo assets
    │   ├── images/
    │   ├── robots.txt
    │   └── sitemap.xml
    ├── src/
    │   ├── components/
    │   │   ├── animations/            # NoiseBackground, Spotlight, Reveal, BorderBeam, Magnetic, CustomCursor
    │   │   ├── common/                # BrandLogo, ThemeSwitcher, SeoHead, ImageUploader, StateViews, DynamicIcon
    │   │   ├── layout/                # Footer (React Frame Footer 1)
    │   │   ├── navigation/            # Navbar (React Frame Navbar 01)
    │   │   └── ui/                    # shadcn/ui Radix primitives
    │   ├── contexts/                  # ThemeContext, AuthContext, SiteSettingsContext
    │   ├── features/
    │   │   ├── blog/                  # BlogCard, ArticleContent, TiptapEditor
    │   │   └── projects/              # ProjectCard
    │   ├── layouts/                   # PublicLayout, AdminLayout
    │   ├── lib/                       # supabase.ts, constants.ts, utils.ts, markdown.ts
    │   ├── pages/                     # home, projects, services, about, blog, contact, admin, NotFoundPage
    │   ├── routes/                    # ProtectedAdminRoute
    │   ├── services/                  # projects, services, blog, contact, settings, storage, dashboard
    │   ├── styles/index.css           # Exact CSS variables, patterns, prose & syntax theme
    │   ├── test/                      # Vitest setup & tests
    │   └── types/database.ts          # Full TypeScript database types
    ├── supabase/
    │   ├── config.toml
    │   ├── migrations/
    │   │   ├── 20270101000000_initial_schema.sql
    │   │   └── 20270101000001_storage_buckets.sql
    │   └── seed.sql
    ├── .env.example
    ├── vercel.json
    ├── vite.config.ts
    ├── QA_REPORT.md
    └── README.md
```

---

## Local Development

```bash
cd "PlayLab Vibe Website"
npm install
cp .env.example .env
# Fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Other scripts:
- `npm run typecheck` — TypeScript check
- `npm run build` — Production build (`dist/`)
- `npm run preview` — Preview production build locally
- `npm test` — Run Vitest suite

---

## Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Copy your **Project URL** and **Anon Public Key** into `.env` (never use the `service_role` key in the frontend):
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   VITE_SITE_URL=https://your-domain.com
   ```
3. Run the database migrations in order via the Supabase **SQL Editor** (or Supabase CLI):
   1. `supabase/migrations/20270101000000_initial_schema.sql`
   2. `supabase/migrations/20270101000001_storage_buckets.sql`
4. Optional development content — run `supabase/seed.sql` (idempotent; uses `ON CONFLICT DO NOTHING`).
5. **Storage Buckets**: Confirm `project-images`, `blog-images`, and `site-assets` exist under **Storage** (created automatically by migration `20270101000001_storage_buckets.sql`).
6. **Auth Redirect URLs**: Under **Authentication → URL Configuration**, set:
   - **Site URL**: `https://your-domain.com` (or `http://localhost:5173` locally)
   - **Redirect URLs**:
     - `http://localhost:5173/admin/reset-password`
     - `https://your-domain.com/admin/reset-password`
7. Disable public self-signup under **Authentication → Providers → Email** if you only want manually invited admins.

### Creating Your First Admin Account

1. Go to **Supabase Dashboard → Authentication → Users → Add User → Create new user**.
2. Enter your admin email and a strong password, and tick **Auto Confirm User**.
3. Copy the new user's UUID, then run this SQL in the **SQL Editor**:
   ```sql
   UPDATE public.profiles
   SET role = 'admin', full_name = 'Your Name'
   WHERE id = 'PASTE-USER-UUID-HERE';
   ```
4. Sign in at `/admin/login`.

### Security Model
- Every table has **Row Level Security (RLS)** enabled.
- Anonymous visitors can only `SELECT` `published` projects, services, and blog posts, plus public `site_settings` keys.
- `contact_messages` is strictly **INSERT-only** for anonymous visitors (enforcing `is_read = false AND is_archived = false`); only admins can read/update/delete.
- `public.profiles` includes a `BEFORE UPDATE` trigger (`prevent_role_escalation`) that prevents non-admins from elevating their role or modifying other admin accounts.
- All uploads to `project-images`, `blog-images`, and `site-assets` require `public.is_admin()`.

---

## Vercel Deployment

1. Push the repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Framework preset: **Vite** (Build command: `npm run build`, Output directory: `dist`). If your Git repository root is the parent `PlayLab Vibe/` folder, set **Root Directory** to `PlayLab Vibe Website`.
4. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_SITE_URL` (your production URL)
5. Deploy. `vercel.json` is pre-configured with SPA route fallback so deep links like `/projects/vibeboard-canvas`, `/blog/...`, and `/admin` work on direct load and refresh, plus security and asset cache headers.
6. Update Supabase **Authentication → URL Configuration** with your deployed Vercel/custom domain.

done