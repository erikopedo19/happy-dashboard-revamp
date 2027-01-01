CREATE TABLE public.content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid,
  content_type text NOT NULL CHECK (content_type IN ('story','listing','event','review','profile')),
  content_id text NOT NULL CHECK (char_length(content_id) BETWEEN 1 AND 100),
  author_id uuid,
  reason text NOT NULL CHECK (reason IN ('spam','inappropriate','harassment','misleading','other')),
  details text CHECK (details IS NULL OR char_length(details) <= 1000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);
CREATE INDEX content_reports_status_created_idx ON public.content_reports (status, created_at DESC);
CREATE INDEX content_reports_author_idx ON public.content_reports (author_id);

GRANT INSERT ON public.content_reports TO anon;
GRANT SELECT, INSERT, UPDATE ON public.content_reports TO authenticated;
GRANT ALL ON public.content_reports TO service_role;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Guests can send reports" ON public.content_reports
  FOR INSERT TO anon
  WITH CHECK (reporter_id IS NULL AND status = 'open' AND resolved_at IS NULL);
CREATE POLICY "Members can send reports as themselves" ON public.content_reports
  FOR INSERT TO authenticated
  WITH CHECK (reporter_id = auth.uid() AND status = 'open' AND resolved_at IS NULL);
CREATE POLICY "Super admins can read reports" ON public.content_reports
  FOR SELECT TO authenticated USING (public.is_super_admin());
CREATE POLICY "Super admins can resolve reports" ON public.content_reports
  FOR UPDATE TO authenticated USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE TABLE public.hidden_accounts (
  user_id uuid NOT NULL,
  hidden_user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, hidden_user_id),
  CHECK (user_id <> hidden_user_id)
);

GRANT SELECT, INSERT, DELETE ON public.hidden_accounts TO authenticated;
GRANT ALL ON public.hidden_accounts TO service_role;
ALTER TABLE public.hidden_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "People read their own hidden accounts" ON public.hidden_accounts
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "People hide accounts for themselves" ON public.hidden_accounts
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "People unhide their own hidden accounts" ON public.hidden_accounts
  FOR DELETE TO authenticated USING (user_id = auth.uid());