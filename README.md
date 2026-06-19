# Model Marketplace API — Assignment 1

A REST API backend for a Model Marketplace platform, built with **Node.js + Express + TypeScript + Supabase PostgreSQL**.

---

## Project Structure

```
src/
├── config/
│   └── supabase.ts           # Supabase client
├── middleware/
│   └── auth.ts               # JWT authentication
├── controllers/
│   ├── company.controller.ts  # Signup, login, profile, KYC
│   ├── companies.controller.ts
│   ├── jobs.controller.ts
│   ├── candidates.controller.ts
│   ├── applications.controller.ts
│   └── skills.controller.ts
├── routes/
│   ├── company.routes.ts
│   ├── companies.routes.ts
│   ├── jobs.routes.ts
│   ├── candidates.routes.ts
│   ├── applications.routes.ts
│   └── skills.routes.ts
└── index.ts                  # Express entry point
supabase/
└── migrations/
    └── 001_initial_schema.sql  # Run this in Supabase SQL Editor
```

---

## Setup Instructions

### Step 1 — Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in
2. Click **New Project** → give it a name (e.g., `model-marketplace`)
3. Once the project is ready, go to **Settings → API**
4. Copy the **Project URL** and **anon/public key** and **service_role key**

### Step 2 — Run the Database Migration

1. In your Supabase project, go to **SQL Editor**
2. Open the file `supabase/migrations/001_initial_schema.sql`
3. Paste the entire content and click **Run**
4. All 8 tables will be created with sample skill data

### Step 3 — Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```env
SUPABASE_URL=https://axulpgpxhkqwgtmejdxg.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=any-random-secret-string
PORT=3000
```

### Step 4 — Run the Server

```bash
pnpm dev
```

Server starts at: `http://localhost:3000`

---

## API Reference

### Deliverable 2 — Company Onboarding + KYC

> Base path: `/api/company`

#### POST `/api/company/signup`
Register a new company.

**Request:**
```json
{
  "companyName": "ABC Pvt Ltd",
  "email": "abc@gmail.com",
  "password": "123456"
}
```
**Response:**
```json
{
  "success": true,
  "companyId": "uuid-here",
  "message": "Company registered successfully"
}
```

---

#### POST `/api/company/login`
Login and get a JWT token.

**Request:**
```json
{
  "email": "abc@gmail.com",
  "password": "123456"
}
```
**Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "data": { "id": "...", "name": "ABC Pvt Ltd", "email": "abc@gmail.com" }
}
```

> ⚠️ Copy the `token` and use it as `Bearer <token>` in the Authorization header for the routes below.

---

#### POST `/api/company/profile` 🔒
Create or update the company profile.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "industry": "IT",
  "website": "https://abc.com",
  "description": "Software company"
}
```

---

#### GET `/api/company/profile` 🔒
Retrieve the company's profile.

---

#### POST `/api/company/kyc` 🔒
Submit KYC details.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "gstNumber": "GST123",
  "panNumber": "ABCDE1234F"
}
```
**Response:**
```json
{
  "success": true,
  "message": "KYC details submitted successfully",
  "data": { "status": "pending", ... }
}
```

---

#### GET `/api/company/kyc` 🔒
Check KYC status.

---

#### GET `/api/company/me` 🔒
Get full company data (company + profile + KYC).

---

### Deliverable 1 — Marketplace Entities

#### Companies
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/companies` | List all companies |
| GET | `/api/companies/:id` | Get company by ID |

#### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/jobs` | Create a job |
| GET | `/api/jobs` | List all jobs (filter by `?company_id=`, `?location=`, `?job_type=`) |
| GET | `/api/jobs/:id` | Get job by ID |
| PUT | `/api/jobs/:id` | Update a job |
| DELETE | `/api/jobs/:id` | Delete a job |

**POST `/api/jobs` Request:**
```json
{
  "company_id": "uuid-of-company",
  "title": "Backend Developer",
  "description": "Build APIs",
  "salary_min": 50000,
  "salary_max": 100000,
  "location": "Bangalore",
  "job_type": "full-time"
}
```

#### Candidates
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/candidates` | Register a candidate |
| GET | `/api/candidates` | List all candidates |
| GET | `/api/candidates/:id` | Get candidate with skills |
| POST | `/api/candidates/:id/skills` | Add skill to candidate |

#### Applications
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/applications` | Apply for a job |
| GET | `/api/applications` | List applications (filter by `?job_id=`, `?candidate_id=`, `?status=`) |
| GET | `/api/applications/:id` | Get application by ID |
| PATCH | `/api/applications/:id/status` | Update status |

#### Skills
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/skills` | Add a skill |
| GET | `/api/skills` | List all skills |

---

## Postman Demo Flow

Follow this flow for the assignment demo:

```
1. POST /api/company/signup     → Get companyId
2. POST /api/company/login      → Get JWT token
3. POST /api/company/profile    → Create profile (use Bearer token)
4. POST /api/company/kyc        → Submit KYC (use Bearer token)
5. GET  /api/company/me         → Verify all data is stored
6. GET  /api/companies          → List all companies
7. POST /api/jobs               → Create a job listing
8. GET  /api/jobs               → List all jobs
9. POST /api/candidates         → Create a candidate
10. POST /api/applications      → Apply for the job
11. GET  /api/applications      → Verify application is stored
```

---

## Tech Stack

- **Runtime:** Node.js v22
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** Supabase PostgreSQL
- **Auth:** JWT + bcrypt
- **Validation:** Zod
