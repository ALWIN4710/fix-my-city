-- Ensure complaint-evidence bucket exists as public and allow authenticated uploads.
INSERT INTO storage.buckets (id, name, public)
VALUES ('complaint-evidence', 'complaint-evidence', TRUE)
ON CONFLICT (id) DO UPDATE SET public = TRUE;

DROP POLICY IF EXISTS "Public read access for complaint evidence" ON storage.objects;
CREATE POLICY "Public read access for complaint evidence"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'complaint-evidence');

DROP POLICY IF EXISTS "Authenticated users can upload complaint evidence" ON storage.objects;
CREATE POLICY "Authenticated users can upload complaint evidence"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'complaint-evidence' AND auth.uid() IS NOT NULL);
