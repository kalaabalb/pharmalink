-- RLS without policies denies row access; revoke direct table privileges as an additional boundary.
REVOKE ALL PRIVILEGES ON TABLE public.platform_principals, public.platform_sessions FROM anon, authenticated;
