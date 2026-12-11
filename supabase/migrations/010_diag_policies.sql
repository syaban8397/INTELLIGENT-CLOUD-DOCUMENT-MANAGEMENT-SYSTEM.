-- TEMPORARY diagnostic (will be dropped by migration 011)
CREATE TABLE public.diag_policies (
  schemaname TEXT,
  tablename TEXT,
  policyname TEXT,
  permissive TEXT,
  roles TEXT,
  cmd TEXT,
  qual TEXT,
  with_check TEXT
);

INSERT INTO public.diag_policies
SELECT schemaname, tablename, policyname, permissive, roles::text, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public';

GRANT SELECT ON public.diag_policies TO anon, authenticated;
