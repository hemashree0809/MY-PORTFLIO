-- Optional SQL migration if you prefer native columns & distinct kind values
-- over the zero-migration metadata envelope currently used by Admin.jsx.
-- Existing RLS policies and auth settings remain unchanged.

ALTER TABLE items
  DROP CONSTRAINT IF EXISTS items_kind_check;

ALTER TABLE items
  ADD CONSTRAINT items_kind_check
  CHECK (kind IN ('project', 'certificate', 'skill', 'experience', 'education', 'hackathon', 'research'));

ALTER TABLE items
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS issue_date text,
  ADD COLUMN IF NOT EXISTS credential_id text,
  ADD COLUMN IF NOT EXISTS pdf_url text,
  ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS featured_order integer DEFAULT 99,
  ADD COLUMN IF NOT EXISTS is_published boolean DEFAULT true;
