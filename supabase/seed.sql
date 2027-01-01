-- PlayLab Vibe — Development Seed Data (Idempotent)
-- Note: Contains PlayLab Vibe studio projects, services, and technical articles.
-- Zero fabricated clients, testimonials, or company statistics.

-- ============================================================
-- 1. Site Settings
-- ============================================================

INSERT INTO public.site_settings (key, value)
VALUES
  (
    'general',
    '{
      "siteName": "PlayLab Vibe",
      "tagline": "Creative Software & Digital Product Studio",
      "description": "PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.",
      "contactEmail": "hello@playlabvibe.com",
      "location": "Remote-first · Global",
      "availabilityText": "Open for select projects"
    }'::jsonb
  ),
  (
    'branding',
    '{
      "lightLogoUrl": "/logos/playlab-vibe-light-bg.png",
      "darkLogoUrl": "/logos/playlab-vibe-dark-bg.png"
    }'::jsonb
  ),
  (
    'social',
    '{
      "links": [
        { "id": "github", "label": "GitHub", "url": "https://github.com", "icon": "github" },
        { "id": "x", "label": "X", "url": "https://x.com", "icon": "x" },
        { "id": "linkedin", "label": "LinkedIn", "url": "https://linkedin.com", "icon": "linkedin" }
      ]
    }'::jsonb
  ),
  (
    'seo',
    '{
      "defaultTitle": "PlayLab Vibe — Building Digital Ideas Into Reality",
      "defaultDescription": "PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.",
      "ogImage": "/logos/playlab-vibe-dark-bg.png",
      "twitterHandle": "@playlabvibe"
    }'::jsonb
  ),
  (
    'homepage',
    '{
      "heroBadge": "Creative Technology Studio",
      "heroTitle": "Building Digital Ideas Into Reality.",
      "heroHighlight": "Reality.",
      "heroSubtitle": "PlayLab Vibe is a creative technology startup building innovative software, digital products, and experiences that solve real-world problems.",
      "primaryCtaLabel": "Explore Our Projects",
      "secondaryCtaLabel": "Let''s Work Together",
      "aboutTitle": "Engineering clarity with creative momentum.",
      "aboutBody": "We operate at the intersection of thoughtful product design and resilient software engineering. Every project begins with understanding the real problem, stripping away unnecessary complexity, and shipping durable systems that scale cleanly.",
      "ctaTitle": "Have an Idea? Let''s Build Something Great.",
      "ctaSubtitle": "Tell us about the product, platform, or experiment you want to ship. We reply directly with practical next steps.",
      "ctaButtonLabel": "Start a Conversation"
    }'::jsonb
  ),
  (
    'footer',
    '{
      "description": "A technology startup and creative software studio crafting modern web apps, AI workflows, and scalable digital products.",
      "copyrightText": "© 2027 PlayLab Vibe. All rights reserved."
    }'::jsonb
  )
ON CONFLICT (key) DO NOTHING;

-- ============================================================
-- 2. Services
-- ============================================================

INSERT INTO public.services (title, slug, description, features, icon, status, display_order)
VALUES
  (
    'Web Application Development',
    'web-application-development',
    'Fast, accessible, and maintainable web applications built with modern React, TypeScript, and resilient backend architectures.',
    '{
      "highlights": ["SPA & SSR architectures", "Design systems & component libraries", "Real-time collaboration & dashboards", "Performance & Core Web Vitals optimization"],
      "technologies": ["React", "TypeScript", "Vite", "Tailwind CSS", "Supabase", "PostgreSQL"],
      "benefits": ["Clean maintainable codebase", "Consistent UI across devices", "Built to iterate quickly"],
      "ctaLabel": "Discuss a Web App"
    }'::jsonb,
    'Globe',
    'published',
    1
  ),
  (
    'Mobile Application Development',
    'mobile-application-development',
    'Cross-platform mobile products designed for smooth gestures, offline resilience, and cohesive native-grade user experiences.',
    '{
      "highlights": ["iOS & Android cross-platform builds", "Offline-first sync workflows", "Push notifications & biometric auth", "App Store & Play Store release pipelines"],
      "technologies": ["React Native", "Expo", "TypeScript", "Supabase", "SQLite"],
      "benefits": ["Shared engineering velocity", "Responsive native feel", "Predictable release cycles"],
      "ctaLabel": "Discuss a Mobile App"
    }'::jsonb,
    'Smartphone',
    'published',
    2
  ),
  (
    'AI & Automation',
    'ai-and-automation',
    'Practical AI integrations and workflow automation that remove repetitive manual steps and augment product intelligence.',
    '{
      "highlights": ["LLM-powered assistants & copilots", "Semantic search & RAG pipelines", "Automated document processing", "Human-in-the-loop review flows"],
      "technologies": ["Python", "TypeScript", "OpenAI / Gemini APIs", "pgvector", "Edge Functions"],
      "benefits": ["Measurable time saved", "Grounded, controllable outputs", "Safe guardrails & observability"],
      "ctaLabel": "Explore AI Workflows"
    }'::jsonb,
    'Sparkles',
    'published',
    3
  ),
  (
    'Backend & API Development',
    'backend-and-api-development',
    'Secure, well-structured APIs, relational data models, and Row Level Security policies designed for long-term reliability.',
    '{
      "highlights": ["REST & real-time API design", "PostgreSQL schema & RLS modeling", "Authentication & role-based access", "Webhook & third-party integrations"],
      "technologies": ["PostgreSQL", "Supabase", "Node.js", "Edge Functions", "REST", "SQL"],
      "benefits": ["Strong security boundaries", "Fast indexed queries", "Clear API contracts"],
      "ctaLabel": "Plan Your Backend"
    }'::jsonb,
    'Server',
    'published',
    4
  ),
  (
    'Custom Software Solutions',
    'custom-software-solutions',
    'Purpose-built internal tools, operational portals, and experimental prototypes tailored precisely to how your team works.',
    '{
      "highlights": ["Internal admin & ops consoles", "Interactive MVPs & proof-of-concepts", "Legacy workflow modernization", "End-to-end technical delivery"],
      "technologies": ["TypeScript", "React", "PostgreSQL", "Docker", "Vercel"],
      "benefits": ["Zero off-the-shelf bloat", "Direct ownership of source code", "Smooth onboarding & docs"],
      "ctaLabel": "Scope a Custom Build"
    }'::jsonb,
    'Cpu',
    'published',
    5
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 3. Projects (PlayLab Vibe Studio Products & Experiments)
-- ============================================================

INSERT INTO public.projects (
  title, slug, description, content, thumbnail_url, gallery, technologies, category, status, featured, display_order
)
VALUES
  (
    'VibeBoard Canvas',
    'vibeboard-canvas',
    'A minimal collaborative spatial workspace for turning raw product notes, architecture sketches, and sprint tasks into structured plans.',
    '{
      "overview": "VibeBoard Canvas is an internal PlayLab Vibe product designed to replace cluttered slide decks during early product discovery.",
      "problem": "Early product ideas are scattered across chat threads, markdown docs, and whiteboard apps with heavy onboarding.",
      "solution": "We built a keyboard-first spatial canvas backed by real-time PostgreSQL subscriptions, clean grid snapping, and instant markdown export.",
      "features": [
        "Infinite snap-to-grid canvas with light and dark modes",
        "Real-time collaborative presence and optimistic state updates",
        "One-click export from canvas cards to structured Markdown specs",
        "Role-scoped share links protected with Row Level Security"
      ],
      "liveUrl": "",
      "githubUrl": "",
      "role": "Internal Studio Product",
      "year": "2026"
    }'::jsonb,
    NULL,
    '[]'::jsonb,
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Framer Motion'],
    'Product',
    'published',
    true,
    1
  ),
  (
    'PulseAPI Monitor',
    'pulseapi-monitor',
    'Lightweight uptime, latency, and schema-drift monitoring dashboard tailored for small engineering teams shipping fast APIs.',
    '{
      "overview": "PulseAPI Monitor focuses on signal over noise by highlighting real latency regressions and breaking JSON payload changes.",
      "problem": "Enterprise observability stacks require hours of setup and bury simple endpoint failures under hundreds of dashboards.",
      "solution": "We created a focused monitoring engine with scheduled edge checks, JSON contract diffing, and clean incident timelines.",
      "features": [
        "Multi-interval HTTP and JSON contract assertions",
        "Historical p50/p95 latency sparklines",
        "Automated webhook alerts for Slack and Discord",
        "Zero-config dark UI built for quick triage"
      ],
      "liveUrl": "",
      "githubUrl": "",
      "role": "Studio Platform",
      "year": "2026"
    }'::jsonb,
    NULL,
    '[]'::jsonb,
    ARRAY['TypeScript', 'PostgreSQL', 'Edge Functions', 'React', 'Recharts'],
    'Developer Tools',
    'published',
    true,
    2
  ),
  (
    'DraftFlow Engine',
    'draftflow-engine',
    'Structured technical publishing pipeline combining a Tiptap rich-text editor, bidirectional Markdown sync, and SEO metadata checks.',
    '{
      "overview": "DraftFlow Engine powers editorial workflows for developer-focused startups that want both rich editing and portable Markdown.",
      "problem": "Teams often have to pick between rigid headless CMS forms or raw git markdown files that non-engineers hesitate to edit.",
      "solution": "By storing canonical Tiptap JSONB alongside generated Markdown in Supabase, both visual editing and portable exports stay in sync.",
      "features": [
        "Tiptap editor with syntax-highlighted code blocks and tables",
        "Instant Markdown import and export",
        "Live reading-time, heading outline, and SEO preview",
        "Draft autosave with safe publish workflows"
      ],
      "liveUrl": "",
      "githubUrl": "",
      "role": "Open Architecture Experiment",
      "year": "2026"
    }'::jsonb,
    NULL,
    '[]'::jsonb,
    ARRAY['Tiptap', 'React', 'Supabase', 'DOMPurify', 'Tailwind CSS'],
    'Web App',
    'published',
    true,
    3
  ),
  (
    'RelayDocs AI',
    'relaydocs-ai',
    'Experimental semantic search and retrieval assistant built to help teams query internal RFCs, runbooks, and architecture decisions.',
    '{
      "overview": "RelayDocs AI explores grounded retrieval with strict source citations so answers remain verifiable.",
      "problem": "Engineering knowledge accumulates across specs and changelogs, making onboarding and incident lookup slow.",
      "solution": "Using PostgreSQL pgvector embeddings and deterministic chunk citations, every synthesized answer links directly back to source lines.",
      "features": [
        "Chunk-level citation links with confidence indicators",
        "Hybrid keyword + vector retrieval inside PostgreSQL",
        "Document ingestion queue with incremental re-indexing",
        "Clean read-only interface for engineering teams"
      ],
      "liveUrl": "",
      "githubUrl": "",
      "role": "AI Experiment",
      "year": "2027"
    }'::jsonb,
    NULL,
    '[]'::jsonb,
    ARRAY['TypeScript', 'PostgreSQL', 'pgvector', 'Python', 'React'],
    'AI & Automation',
    'published',
    false,
    4
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 4. Blog Categories
-- ============================================================

INSERT INTO public.blog_categories (name, slug, description)
VALUES
  ('Engineering', 'engineering', 'Architecture notes, TypeScript patterns, PostgreSQL design, and performance engineering.'),
  ('Product Design', 'product-design', 'Design systems, motion choreography, accessibility, and minimalist UI craft.'),
  ('AI & Systems', 'ai-systems', 'Practical LLM workflows, automation pipelines, and reliable system integration.')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- 5. Blog Posts
-- ============================================================

INSERT INTO public.blog_posts (
  title, slug, excerpt, content, markdown_content, cover_image, category_id, tags, status, featured, seo_title, seo_description, published_at
)
SELECT
  'Designing Secure Multi-Role Apps with Supabase RLS',
  'designing-secure-multi-role-apps-supabase-rls',
  'Why frontend route guards are never enough, and how we structure PostgreSQL Row Level Security policies for clean admin dashboards.',
  '{
    "type": "doc",
    "content": [
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Start Security at the Database Layer" }] },
      { "type": "paragraph", "content": [{ "type": "text", "text": "Frontend route guards improve user experience, but they cannot enforce access control. Every query sent with the public anon key hits PostgreSQL directly, which means Row Level Security (RLS) is your real security boundary." }] },
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "A Reusable is_admin() Helper" }] },
      { "type": "paragraph", "content": [{ "type": "text", "text": "Instead of duplicating subqueries across dozens of policies, define a single SECURITY DEFINER helper function pinned to the public search path." }] },
      { "type": "codeBlock", "attrs": { "language": "sql" }, "content": [{ "type": "text", "text": "CREATE OR REPLACE FUNCTION public.is_admin()\nRETURNS BOOLEAN\nLANGUAGE sql\nSTABLE\nSECURITY DEFINER\nSET search_path = public\nAS $$\n  SELECT EXISTS (\n    SELECT 1 FROM public.profiles\n    WHERE id = auth.uid() AND role = ''admin''\n  );\n$$;" }] },
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Guard Against Role Escalation" }] },
      { "type": "bulletList", "content": [
        { "type": "listItem", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Default new user profiles to the lowest privilege role." }] }] },
        { "type": "listItem", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Add a BEFORE UPDATE trigger blocking non-admins from changing role columns." }] }] },
        { "type": "listItem", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Keep private submission tables like contact_messages insert-only for anonymous visitors." }] }] }
      ] }
    ]
  }'::jsonb,
  E'## Start Security at the Database Layer\n\nFrontend route guards improve user experience, but they cannot enforce access control. Every query sent with the public anon key hits PostgreSQL directly, which means Row Level Security (RLS) is your real security boundary.\n\n## A Reusable is_admin() Helper\n\nInstead of duplicating subqueries across dozens of policies, define a single SECURITY DEFINER helper function pinned to the public search path.\n\n```sql\nCREATE OR REPLACE FUNCTION public.is_admin()\nRETURNS BOOLEAN\nLANGUAGE sql\nSTABLE\nSECURITY DEFINER\nSET search_path = public\nAS $$\n  SELECT EXISTS (\n    SELECT 1 FROM public.profiles\n    WHERE id = auth.uid() AND role = ''admin''\n  );\n$$;\n```\n\n## Guard Against Role Escalation\n\n- Default new user profiles to the lowest privilege role.\n- Add a BEFORE UPDATE trigger blocking non-admins from changing role columns.\n- Keep private submission tables like contact_messages insert-only for anonymous visitors.',
  NULL,
  cat.id,
  ARRAY['Supabase', 'PostgreSQL', 'Security', 'RLS'],
  'published',
  true,
  'Designing Secure Multi-Role Apps with Supabase RLS | PlayLab Vibe',
  'Learn how to enforce real authorization using PostgreSQL Row Level Security, triggers, and minimal helper functions.',
  now() - INTERVAL '4 days'
FROM public.blog_categories cat
WHERE cat.slug = 'engineering'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_posts (
  title, slug, excerpt, content, markdown_content, cover_image, category_id, tags, status, featured, seo_title, seo_description, published_at
)
SELECT
  'Building a Zero-FOUC Light, Dark, and System Theme Engine',
  'zero-fouc-light-dark-system-theme-engine',
  'A practical guide to CSS variables, inline bootstrap scripts, and theme-aware assets that never flash on page load.',
  '{
    "type": "doc",
    "content": [
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Why Theme Flashes Happen" }] },
      { "type": "paragraph", "content": [{ "type": "text", "text": "When React reads localStorage inside useEffect, the browser paints a frame using default light styles before JavaScript executes. The fix is a tiny synchronous script inside index.html." }] },
      { "type": "codeBlock", "attrs": { "language": "javascript" }, "content": [{ "type": "text", "text": "var stored = localStorage.getItem(''playlab-vibe-theme'');\nvar prefersDark = window.matchMedia(''(prefers-color-scheme: dark)'').matches;\nvar resolved = stored === ''light'' || stored === ''dark'' ? stored : (prefersDark ? ''dark'' : ''light'');\ndocument.documentElement.setAttribute(''data-theme'', resolved);" }] },
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Keep Tokens Minimal and Semantic" }] },
      { "type": "paragraph", "content": [{ "type": "text", "text": "Defining surface, text, border, and pattern variables on :root and [data-theme=\"dark\"] ensures components, code blocks, and SVG patterns adapt together with zero extra re-renders." }] }
    ]
  }'::jsonb,
  E'## Why Theme Flashes Happen\n\nWhen React reads localStorage inside useEffect, the browser paints a frame using default light styles before JavaScript executes. The fix is a tiny synchronous script inside index.html.\n\n```javascript\nvar stored = localStorage.getItem(''playlab-vibe-theme'');\nvar prefersDark = window.matchMedia(''(prefers-color-scheme: dark)'').matches;\nvar resolved = stored === ''light'' || stored === ''dark'' ? stored : (prefersDark ? ''dark'' : ''light'');\ndocument.documentElement.setAttribute(''data-theme'', resolved);\n```\n\n## Keep Tokens Minimal and Semantic\n\nDefining surface, text, border, and pattern variables on :root and [data-theme="dark"] ensures components, code blocks, and SVG patterns adapt together with zero extra re-renders.',
  NULL,
  cat.id,
  ARRAY['CSS', 'Design Systems', 'React', 'Accessibility'],
  'published',
  false,
  'Zero-FOUC Theme Engine with CSS Variables | PlayLab Vibe',
  'Eliminate dark mode flash on reload using inline head scripts and semantic CSS variables.',
  now() - INTERVAL '10 days'
FROM public.blog_categories cat
WHERE cat.slug = 'product-design'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_posts (
  title, slug, excerpt, content, markdown_content, cover_image, category_id, tags, status, featured, seo_title, seo_description, published_at
)
SELECT
  'Practical AI Automation Patterns That Stay Reliable',
  'practical-ai-automation-patterns',
  'How to pair deterministic workflows with structured LLM steps, clear fallbacks, and human review checkpoints.',
  '{
    "type": "doc",
    "content": [
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Deterministic First, Probabilistic Second" }] },
      { "type": "paragraph", "content": [{ "type": "text", "text": "The most dependable automation pipelines let deterministic code handle routing, validation, and database writes. Reserve model calls for classification, extraction, and drafting." }] },
      { "type": "blockquote", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Treat LLM output like untrusted user input: validate schemas, log prompts, and design graceful fallback states." }] }] },
      { "type": "heading", "attrs": { "level": 2 }, "content": [{ "type": "text", "text": "Three Checkpoints We Always Add" }] },
      { "type": "orderedList", "content": [
        { "type": "listItem", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Strict schema validation with Zod or JSON Schema." }] }] },
        { "type": "listItem", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Source citations whenever summarizing internal documentation." }] }] },
        { "type": "listItem", "content": [{ "type": "paragraph", "content": [{ "type": "text", "text": "Human-in-the-loop approval before customer-facing actions." }] }] }
      ] }
    ]
  }'::jsonb,
  E'## Deterministic First, Probabilistic Second\n\nThe most dependable automation pipelines let deterministic code handle routing, validation, and database writes. Reserve model calls for classification, extraction, and drafting.\n\n> Treat LLM output like untrusted user input: validate schemas, log prompts, and design graceful fallback states.\n\n## Three Checkpoints We Always Add\n\n1. Strict schema validation with Zod or JSON Schema.\n2. Source citations whenever summarizing internal documentation.\n3. Human-in-the-loop approval before customer-facing actions.',
  NULL,
  cat.id,
  ARRAY['AI', 'Automation', 'Architecture'],
  'published',
  false,
  'Practical AI Automation Patterns | PlayLab Vibe',
  'Design dependable AI workflows by combining deterministic orchestration with validated model steps.',
  now() - INTERVAL '18 days'
FROM public.blog_categories cat
WHERE cat.slug = 'ai-systems'
ON CONFLICT (slug) DO NOTHING;
