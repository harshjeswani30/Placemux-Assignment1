-- ============================================================
-- Migration 002: Row Level Security (RLS)
-- PDF requires: Postgres / Supabase (schema, RLS, migrations)
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE companies         ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_kyc       ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs              ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates        ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills            ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidate_skills  ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications      ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PUBLIC read policies (anyone can read jobs, skills, companies)
-- ============================================================
CREATE POLICY "Public can read jobs"
  ON jobs FOR SELECT USING (is_active = true);

CREATE POLICY "Public can read skills"
  ON skills FOR SELECT USING (true);

CREATE POLICY "Public can read companies (basic info)"
  ON companies FOR SELECT USING (true);

CREATE POLICY "Public can read company profiles"
  ON company_profiles FOR SELECT USING (true);

-- ============================================================
-- SERVICE ROLE bypass (our backend uses service_role key)
-- This allows our Express backend to bypass RLS entirely
-- ============================================================
CREATE POLICY "Service role full access - companies"
  ON companies FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - company_profiles"
  ON company_profiles FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - company_kyc"
  ON company_kyc FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - jobs"
  ON jobs FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - candidates"
  ON candidates FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - candidate_skills"
  ON candidate_skills FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - applications"
  ON applications FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Service role full access - skills"
  ON skills FOR ALL USING (true) WITH CHECK (true);
