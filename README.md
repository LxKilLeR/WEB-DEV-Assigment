# Next-Gen Student Dashboard

A production-quality futuristic Student Learning Dashboard built with:
- Next.js 15 App Router
- TypeScript
- Tailwind CSS v4
- Framer Motion
- shadcn/ui & Radix Primitives
- Supabase

## Getting Started

1. Clone or download the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up Supabase:
   - Create a new Supabase project.
   - Run the full `schema.sql` (creates users, courses, activity_logs, study_stats, RLS policies, and seed data).
   - Copy `.env.example` to `.env.local` and fill the keys:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY` (server-only; use for migrations/seeding)
   - Apply the SQL via the Supabase SQL editor or a migration script using the service role key.
4. Run the development server:
   ```bash
   npm run dev
   ```

## Architecture

This project follows Stitch MCP architectural principles:
- Reusable UI primitives (`TileShell`, `HoverLayer`)
- Shared motion systems (`springPresets`, `staggerVariants`)
- Composable tile system (`HeroTile`, `CourseTiles`, etc.)
- Centralized design tokens (Tailwind v4)
- Server-side fetching ready
