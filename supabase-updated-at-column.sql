-- Run this in Supabase → SQL Editor to add the updated_at tracking column.

ALTER TABLE opportunities
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

UPDATE opportunities
  SET updated_at = now()
  WHERE updated_at IS NULL;
