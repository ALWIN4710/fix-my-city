-- Add video evidence columns for citizen submissions and department resolution proofs.

ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS before_video_url TEXT,
  ADD COLUMN IF NOT EXISTS after_video_url TEXT;
