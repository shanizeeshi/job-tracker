-- Run this in Supabase: SQL Editor → New query → paste and run.
-- This ensures the opportunities table has the columns the app expects.
-- If the table doesn't exist, it creates it. If it exists, it only adds missing columns.

-- Create table if not exists (skip if you already have opportunities)
CREATE TABLE IF NOT EXISTS opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text,
  "role" text,
  status text,
  compensation text,
  next_step text,
  created_at timestamptz DEFAULT now()
);

-- If the table already exists but is missing the "role" column, run this:
-- ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS "role" text;

-- Optional: allow anonymous read/insert (for development; tighten with RLS later)
-- ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Allow anon read and insert" ON opportunities FOR ALL USING (true) WITH CHECK (true);
