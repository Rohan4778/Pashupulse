-- V2__ai_assessment_persistence_and_audit.sql
-- PashuPulse Phase 2: AI Assessment Persistence & Clinical Auditability

-- 1. Ensure existing entity columns exist on disease_reports
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS animal_name VARCHAR(150);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS animal_type VARCHAR(50);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS photo_url VARCHAR(500);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS assigned_vet_name VARCHAR(150);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS assigned_vet_mobile VARCHAR(15);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS vet_notes TEXT;
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS client_report_id VARCHAR(64);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS ai_provider VARCHAR(32);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS ai_model VARCHAR(64);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS assessment_source VARCHAR(32);

-- 2. Phase 2 AI assessment persistence columns on disease_reports
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS overall_assessment TEXT;
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS confidence VARCHAR(30);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS possible_conditions_json TEXT;
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS recommended_checks_json TEXT;
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS biosecurity_actions_json TEXT;
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS risk_score INTEGER;
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS priority VARCHAR(20);
ALTER TABLE disease_reports ADD COLUMN IF NOT EXISTS ai_latency_ms BIGINT;

-- 3. Dedicated ai_audit_logs table
CREATE TABLE IF NOT EXISTS ai_audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    report_id VARCHAR(50),
    case_id VARCHAR(50),
    provider VARCHAR(32) NOT NULL,
    model VARCHAR(64),
    assessment_source VARCHAR(32) NOT NULL,
    status VARCHAR(20) NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    latency_ms BIGINT,
    input_metadata TEXT,
    raw_response_json TEXT,
    error_type VARCHAR(100),
    error_message TEXT
);

-- 4. Audit query indexes
CREATE INDEX IF NOT EXISTS idx_ai_audit_logs_report_id ON ai_audit_logs(report_id);
CREATE INDEX IF NOT EXISTS idx_ai_audit_logs_case_id ON ai_audit_logs(case_id);
CREATE INDEX IF NOT EXISTS idx_ai_audit_logs_timestamp ON ai_audit_logs(timestamp DESC);

