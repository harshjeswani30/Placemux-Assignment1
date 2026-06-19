-- ============================================================
-- Model Marketplace Database Schema
-- Assignment 1 — Migration 001
-- Run this entire script in Supabase SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- companies
CREATE TABLE IF NOT EXISTS companies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  phone         VARCHAR(20),
  is_verified   BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- company_profiles
CREATE TABLE IF NOT EXISTS company_profiles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID UNIQUE NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  industry    VARCHAR(100),
  website     VARCHAR(255),
  description TEXT,
  logo_url    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- company_kyc
CREATE TABLE IF NOT EXISTS company_kyc (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id   UUID UNIQUE NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  gst_number   VARCHAR(50),
  pan_number   VARCHAR(20),
  status       VARCHAR(20) DEFAULT 'pending'
                 CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- jobs
CREATE TABLE IF NOT EXISTS jobs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  description TEXT,
  salary_min  INTEGER,
  salary_max  INTEGER,
  location    VARCHAR(255),
  job_type    VARCHAR(50) DEFAULT 'full-time'
                CHECK (job_type IN ('full-time','part-time','contract','internship','remote')),
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- candidates
CREATE TABLE IF NOT EXISTS candidates (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(255) NOT NULL,
  email      VARCHAR(255) UNIQUE NOT NULL,
  phone      VARCHAR(20),
  resume_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- skills (master list)
CREATE TABLE IF NOT EXISTS skills (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(100) UNIQUE NOT NULL,
  category   VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- candidate_skills (many-to-many)
CREATE TABLE IF NOT EXISTS candidate_skills (
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  skill_id     UUID NOT NULL REFERENCES skills(id)     ON DELETE CASCADE,
  PRIMARY KEY (candidate_id, skill_id)
);

-- applications
CREATE TABLE IF NOT EXISTS applications (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id       UUID NOT NULL REFERENCES jobs(id)       ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  status       VARCHAR(20) DEFAULT 'applied'
                 CHECK (status IN ('applied','reviewed','shortlisted','rejected','hired')),
  cover_letter TEXT,
  applied_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_id, candidate_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_jobs_company      ON jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_active       ON jobs(is_active);
CREATE INDEX IF NOT EXISTS idx_apps_job          ON applications(job_id);
CREATE INDEX IF NOT EXISTS idx_apps_candidate    ON applications(candidate_id);

-- Seed skills
INSERT INTO skills (name, category) VALUES
  ('JavaScript',      'Programming'),
  ('TypeScript',      'Programming'),
  ('Python',          'Programming'),
  ('React',           'Frontend'),
  ('Node.js',         'Backend'),
  ('PostgreSQL',      'Database'),
  ('MongoDB',         'Database'),
  ('AWS',             'Cloud'),
  ('Docker',          'DevOps'),
  ('Machine Learning','AI/ML')
ON CONFLICT (name) DO NOTHING;
