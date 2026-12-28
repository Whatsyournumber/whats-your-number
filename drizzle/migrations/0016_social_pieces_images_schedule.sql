ALTER TABLE public.social_pieces
  ADD COLUMN images jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN scheduled_at timestamptz;