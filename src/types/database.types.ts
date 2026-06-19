export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      applications: {
        Row: {
          applied_at: string | null
          candidate_id: string
          cover_letter: string | null
          id: string
          job_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          applied_at?: string | null
          candidate_id: string
          cover_letter?: string | null
          id?: string
          job_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          applied_at?: string | null
          candidate_id?: string
          cover_letter?: string | null
          id?: string
          job_id?: string
          status?: string | null
          updated_at?: string | null
        }
      }
      candidate_skills: {
        Row: { candidate_id: string; skill_id: string }
        Insert: { candidate_id: string; skill_id: string }
        Update: { candidate_id?: string; skill_id?: string }
      }
      candidates: {
        Row: {
          created_at: string | null
          email: string
          id: string
          name: string
          phone: string | null
          resume_url: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          name: string
          phone?: string | null
          resume_url?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string | null
          resume_url?: string | null
          updated_at?: string | null
        }
      }
      companies: {
        Row: {
          created_at: string | null
          email: string
          id: string
          is_verified: boolean | null
          name: string
          password_hash: string
          phone: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          is_verified?: boolean | null
          name: string
          password_hash: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          is_verified?: boolean | null
          name?: string
          password_hash?: string
          phone?: string | null
          updated_at?: string | null
        }
      }
      company_kyc: {
        Row: {
          company_id: string
          gst_number: string | null
          id: string
          pan_number: string | null
          status: string | null
          submitted_at: string | null
          updated_at: string | null
        }
        Insert: {
          company_id: string
          gst_number?: string | null
          id?: string
          pan_number?: string | null
          status?: string | null
          submitted_at?: string | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          gst_number?: string | null
          id?: string
          pan_number?: string | null
          status?: string | null
          submitted_at?: string | null
          updated_at?: string | null
        }
      }
      company_profiles: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          industry: string | null
          logo_url: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          industry?: string | null
          logo_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          industry?: string | null
          logo_url?: string | null
          updated_at?: string | null
          website?: string | null
        }
      }
      jobs: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          job_type: string | null
          location: string | null
          salary_max: number | null
          salary_min: number | null
          title: string
          updated_at: string | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string | null
          location?: string | null
          salary_max?: number | null
          salary_min?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string | null
          location?: string | null
          salary_max?: number | null
          salary_min?: number | null
          title?: string
          updated_at?: string | null
        }
      }
      skills: {
        Row: {
          category: string | null
          created_at: string | null
          id: string
          name: string
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          id?: string
          name?: string
        }
      }
    }
  }
}
