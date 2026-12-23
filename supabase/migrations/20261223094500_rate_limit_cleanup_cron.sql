BEGIN;

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

DO $schedule$
DECLARE
  existing_job record;
BEGIN
  FOR existing_job IN
    SELECT jobid
      FROM cron.job
     WHERE jobname = 'pharmalink-rate-limit-cleanup'
  LOOP
    PERFORM cron.unschedule(existing_job.jobid);
  END LOOP;

  PERFORM cron.schedule(
    'pharmalink-rate-limit-cleanup',
    '17 3 * * *',
    'SELECT platform_private.prune_expired_login_rate_limits(5000);'
  );
END
$schedule$;

COMMIT;
