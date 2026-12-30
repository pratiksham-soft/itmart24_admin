// Explicit deployment step only: runtime never creates tables or changes other Admin schemas.
export const GROWTH_SCHEMA_VERSION = 1;
export const GROWTH_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS ai_growth_meta (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  schema_version integer NOT NULL,
  revision bigint NOT NULL DEFAULT 0,
  root jsonb NOT NULL DEFAULT '{}'::jsonb
);
INSERT INTO ai_growth_meta(singleton,schema_version) VALUES (true,1) ON CONFLICT DO NOTHING;
CREATE SEQUENCE IF NOT EXISTS ai_growth_record_order;
CREATE TABLE IF NOT EXISTS ai_growth_records (
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data)='object'),
  order_key bigint NOT NULL DEFAULT nextval('ai_growth_record_order'),
  revision bigint NOT NULL DEFAULT 1,
  PRIMARY KEY(entity_type,entity_id),
  CHECK (entity_type IN ('configs','evidence','assignments','jobs','opportunities','snapshots','proposals','analyticsCache','analyticsStatus','activity','usage')),
  CHECK ((entity_id = CASE WHEN entity_type='configs' THEN data->>'agentId' WHEN entity_type='analyticsCache' THEN data->>'key' WHEN entity_type='analyticsStatus' THEN data->>'provider' ELSE data->>'id' END) IS TRUE)
);
CREATE INDEX IF NOT EXISTS ai_growth_record_order_idx ON ai_growth_records(entity_type,order_key DESC);
CREATE UNIQUE INDEX IF NOT EXISTS ai_growth_idempotency_idx ON ai_growth_records((data->>'agentId'),(data->>'idempotencyKey')) WHERE entity_type='assignments' AND nullif(data->>'idempotencyKey','') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ai_growth_live_evidence_idx ON ai_growth_records((data->>'retrievalKey'),(data->>'dataFingerprint')) WHERE entity_type='evidence' AND nullif(data->>'retrievalKey','') IS NOT NULL AND nullif(data->>'dataFingerprint','') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ai_growth_import_evidence_idx ON ai_growth_records((data->>'importFingerprint')) WHERE entity_type='evidence' AND nullif(data->>'importFingerprint','') IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ai_growth_current_assignment_idx ON ai_growth_records((data->>'agentId'),(data->>'provenanceStatus'),coalesce(data->>'includeTestFixtures','false')) WHERE entity_type='assignments' AND data->>'status'='completed' AND data->>'provenanceStatus' IN ('genuine','fixture') AND nullif(data->>'supersededByAssignmentId','') IS NULL;
CREATE TABLE IF NOT EXISTS ai_growth_relations (
  entity_type text NOT NULL, entity_id text NOT NULL, relation_name text NOT NULL,
  target_type text NOT NULL, target_id text NOT NULL,
  PRIMARY KEY(entity_type,entity_id,relation_name,target_type,target_id),
  FOREIGN KEY(entity_type,entity_id) REFERENCES ai_growth_records(entity_type,entity_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY(target_type,target_id) REFERENCES ai_growth_records(entity_type,entity_id) DEFERRABLE INITIALLY DEFERRED
);
CREATE TABLE IF NOT EXISTS ai_growth_executions (
  execution_key text PRIMARY KEY, operation text NOT NULL, status text NOT NULL CHECK(status IN ('running','completed','failed')),
  owner text, lease_until timestamptz, attempts integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(), error_code text
);
CREATE TABLE IF NOT EXISTS ai_growth_imports (
  source_sha256 text PRIMARY KEY, imported_at timestamptz NOT NULL DEFAULT now(), result jsonb NOT NULL
);
-- Optional 02C extension, installed only by the existing explicit schema command.
CREATE TABLE IF NOT EXISTS ai_growth_monitoring_runs (
  occurrence_key text PRIMARY KEY, mode text NOT NULL CHECK(mode IN ('manual','scheduled')),
  scheduled_at timestamptz NOT NULL, config jsonb NOT NULL,
  status text NOT NULL CHECK(status IN ('running','retry_wait','succeeded','partial','failed')),
  owner text NOT NULL, lease_until timestamptz, attempts integer NOT NULL DEFAULT 1,
  retry_at timestamptz, attempted_at timestamptz NOT NULL, completed_at timestamptz,
  result jsonb NOT NULL DEFAULT '{}'::jsonb, error_code text
);
CREATE UNIQUE INDEX IF NOT EXISTS ai_growth_monitoring_single_worker ON ai_growth_monitoring_runs((1)) WHERE status='running';
CREATE TABLE IF NOT EXISTS ai_growth_monitoring_requests (
  id text PRIMARY KEY, occurrence_key text NOT NULL REFERENCES ai_growth_monitoring_runs(occurrence_key),
  owner text NOT NULL, provider text NOT NULL CHECK(provider IN ('gsc','ga4')), budget_day date NOT NULL,
  status text NOT NULL CHECK(status IN ('attempted','successful','failed')), created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX IF NOT EXISTS ai_growth_monitoring_daily_requests ON ai_growth_monitoring_requests(provider,budget_day);
CREATE TABLE IF NOT EXISTS ai_growth_monitoring_attempts (
  occurrence_key text NOT NULL REFERENCES ai_growth_monitoring_runs(occurrence_key), attempt integer NOT NULL,
  owner text NOT NULL, started_at timestamptz NOT NULL, completed_at timestamptz, outcome text NOT NULL,
  result jsonb NOT NULL DEFAULT '{}'::jsonb, PRIMARY KEY(occurrence_key,attempt)
);
-- 02D optional extension. Installed only through the existing explicit schema command.
CREATE TABLE IF NOT EXISTS ai_growth_ai_runs (
  binding_hash text PRIMARY KEY, opportunity_id text NOT NULL, owner text NOT NULL,
  status text NOT NULL CHECK(status IN ('running','succeeded','failed','stale','rejected','uncertain')),
  attempts integer NOT NULL DEFAULT 1, lease_until timestamptz, retry_at timestamptz,
  job_id text NOT NULL, context jsonb NOT NULL, result jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_code text, created_at timestamptz NOT NULL DEFAULT clock_timestamp(), updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE IF NOT EXISTS ai_growth_ai_keys (
  request_key text PRIMARY KEY, request_hash text NOT NULL, binding_hash text NOT NULL REFERENCES ai_growth_ai_runs(binding_hash)
);
CREATE TABLE IF NOT EXISTS ai_growth_ai_requests (
  id text PRIMARY KEY, binding_hash text NOT NULL REFERENCES ai_growth_ai_runs(binding_hash), execution_group text NOT NULL,
  attempt integer NOT NULL, owner text NOT NULL, provider text NOT NULL, model text NOT NULL, budget_day date NOT NULL,
  outcome text NOT NULL CHECK(outcome IN ('reserved','successful','failed','uncertain')),
  reserved_input integer NOT NULL, reserved_output integer NOT NULL, reserved_usd numeric(16,8) NOT NULL CHECK(reserved_usd>=0),
  input_tokens integer, output_tokens integer, estimated_usd numeric(16,8), billed_usd numeric(16,8), currency text NOT NULL DEFAULT 'USD',
  pricing jsonb NOT NULL, response_id text, provider_request_id text, returned_model text, error_code text, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE(binding_hash,attempt)
);
CREATE INDEX IF NOT EXISTS ai_growth_ai_request_day ON ai_growth_ai_requests(budget_day);
`;
