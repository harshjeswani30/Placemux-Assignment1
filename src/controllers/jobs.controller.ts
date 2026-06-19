import { Request, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../config/supabase';

const jobSchema = z.object({
  company_id: z.string().uuid('Invalid company ID'),
  title: z.string().min(2, 'Title is required'),
  description: z.string().optional(),
  salary_min: z.number().int().positive().optional(),
  salary_max: z.number().int().positive().optional(),
  location: z.string().optional(),
  job_type: z
    .enum(['full-time', 'part-time', 'contract', 'internship', 'remote'])
    .default('full-time'),
});

// POST /api/jobs
export const createJob = async (req: Request, res: Response): Promise<void> => {
  const parsed = jobSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { data, error } = await supabase
    .from('jobs')
    .insert(parsed.data)
    .select()
    .single();

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.status(201).json({ success: true, message: 'Job created', data });
};

// GET /api/jobs
export const getJobs = async (req: Request, res: Response): Promise<void> => {
  const { company_id, location, job_type } = req.query;

  let query = supabase
    .from('jobs')
    .select(`
      *,
      companies (id, name, email)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (company_id) query = query.eq('company_id', company_id as string);
  if (location)   query = query.ilike('location', `%${location}%`);
  if (job_type)   query = query.eq('job_type', job_type as string);

  const { data, error } = await query;

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.json({ success: true, count: data.length, data });
};

// GET /api/jobs/:id
export const getJobById = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('jobs')
    .select(`*, companies (id, name, email)`)
    .eq('id', req.params.id)
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Job not found' });
    return;
  }

  res.json({ success: true, data });
};

// PUT /api/jobs/:id
export const updateJob = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('jobs')
    .update({ ...req.body, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Job not found or update failed' });
    return;
  }

  res.json({ success: true, message: 'Job updated', data });
};

// DELETE /api/jobs/:id
export const deleteJob = async (req: Request, res: Response): Promise<void> => {
  const { error } = await supabase
    .from('jobs')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.json({ success: true, message: 'Job deleted' });
};
