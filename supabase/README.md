# Supabase CMS Foundation Guide

## 1. Create the Supabase Project
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard) and create a new project.
2. Disable public sign-ups in **Authentication -> Providers -> Email** (or **Authentication -> Sign In / Up -> Allow new users to sign up = OFF**) so no visitor can register an account.

## 2. Configure Environment Variables
1. Copy `.env.example` to `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings -> API**.
3. **Never** place the `service_role` key in `.env.local` or any `VITE_*` variable.

## 3. Apply Database Migration & Seed Content
Run the SQL files in **Supabase Dashboard -> SQL Editor** (or via Supabase CLI `supabase db push`):
1. Run `supabase/migrations/001_initial_cms.sql` to create all 14 tables, `updated_at` triggers, `public.is_admin()`, `public.is_media_asset_referenced()`, RLS policies, and the `portfolio-media` storage bucket.
2. Run `supabase/seed.sql` to populate the initial portfolio content safely (idempotent via `ON CONFLICT DO NOTHING`).

## 4. Provision the First Admin Securely
1. In **Supabase Dashboard -> Authentication -> Users**, click **Add user -> Create new user** with your admin email and a strong password.
2. Copy the created user's UUID and run in **SQL Editor**:
   ```sql
   INSERT INTO public.admin_users (user_id, email, role)
   VALUES ('<AUTH_USER_UUID>', 'your-admin-email@example.com', 'admin');
   ```
3. Do not grant `INSERT`/`UPDATE`/`DELETE` on `admin_users` to `anon` or `authenticated`.

## 5. Verify Row Level Security (RLS)
In **SQL Editor**, verify:
- Every table has `rowsecurity = true`:
  ```sql
  SELECT tablename, rowsecurity
  FROM pg_tables
  WHERE schemaname = 'public'
  ORDER BY tablename;
  ```
- `anon` users can `SELECT` only `status = 'published'` rows and cannot `INSERT`, `UPDATE`, or `DELETE` any table.
- Authenticated users not in `public.admin_users` cannot read drafts or modify any content.
- `media_assets` deletion is blocked if `public.is_media_asset_referenced(public_url)` returns `true`.
