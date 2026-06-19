import { Request, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../config/supabase';

const candidateSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  resume_url: z.string().url().optional(),
});

// POST /api/candidates
export const createCandidate = async (req: Request, res: Response): Promise<void> => {
  const parsed = candidateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { data: existing } = await supabase
    .from('candidates')
    .select('id')
    .eq('email', parsed.data.email)
    .single();

  if (existing) {
    res.status(409).json({ success: false, message: 'Email already registered' });
    return;
  }

  const { data, error } = await supabase
    .from('candidates')
    .insert(parsed.data)
    .select()
    .single();

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.status(201).json({ success: true, message: 'Candidate registered', data });
};

// GET /api/candidates
export const getCandidates = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('candidates')
    .select(`*, candidate_skills(skill_id, skills(name, category))`)
    .order('created_at', { ascending: false });

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.json({ success: true, count: data.length, data });
};

// GET /api/candidates/:id
export const getCandidateById = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('candidates')
    .select(`*, candidate_skills(skill_id, skills(name, category))`)
    .eq('id', req.params.id)
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Candidate not found' });
    return;
  }

  res.json({ success: true, data });
};

// POST /api/candidates/:id/skills  — attach skills to a candidate
export const addCandidateSkill = async (req: Request, res: Response): Promise<void> => {
  const { skill_id } = req.body;

  if (!skill_id) {
    res.status(400).json({ success: false, message: 'skill_id is required' });
    return;
  }

  const { error } = await supabase
    .from('candidate_skills')
    .insert({ candidate_id: req.params.id, skill_id });

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.status(201).json({ success: true, message: 'Skill added to candidate' });
};
