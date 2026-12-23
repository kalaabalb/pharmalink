-- Keep platform identity and session records inaccessible through client-facing roles by default.
-- No anon/authenticated policies are created; a trusted server-side database path is required.
ALTER TABLE public.platform_principals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_sessions ENABLE ROW LEVEL SECURITY;
