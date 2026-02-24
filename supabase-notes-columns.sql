-- Run this in Supabase → SQL Editor to enable Notes on opportunities.
-- 1) Add the notes columns
ALTER TABLE opportunities
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS notes_updated_at timestamptz;

-- 2) If you have Row Level Security (RLS) enabled, allow anon to update rows for notes:
-- (Uncomment and run only if Save Notes fails with a permission/RLS error.)
/*
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anon to update opportunities"
  ON opportunities FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anon to select opportunities"
  ON opportunities FOR SELECT
  TO anon
  USING (true);
*/
