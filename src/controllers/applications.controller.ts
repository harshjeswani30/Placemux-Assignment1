import { Request, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';

const applicationSchema = z.object({
  job_id: z.string().uuid('Invalid job ID'),
  candidate_id: z.string().uuid('Invalid candidate ID'),
  cover_letter: z.string().optional(),
  idempotency_key: z.string().optional(), // PDF: idempotency for retry safety
});

const statusValues = ['applied', 'reviewed', 'shortlisted', 'rejected', 'hired'] as const;

// ── POST /api/applications ────────────────────────────────
// Idempotent: same job+candidate pair never creates duplicate rows
export const createApplication = async (req: Request, res: Response): Promise<void> => {
  const parsed = applicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { job_id, candidate_id, cover_letter } = parsed.data;

  // Verify job exists and is active
  const { data: job } = await supabase
    .from('jobs')
    .select('id, title, is_active')
    .eq('id', job_id)
    .single();

  if (!job) {
    res.status(404).json({ success: false, message: 'Job not found' });
    return;
  }

  if (!job.is_active) {
    res.status(400).json({ success: false, message: 'This job is no longer active' });
    return;
  }

  // Verify candidate exists
  const { data: candidate } = await supabase
    .from('candidates')
    .select('id')
    .eq('id', candidate_id)
    .single();

  if (!candidate) {
    res.status(404).json({ success: false, message: 'Candidate not found' });
    return;
  }

  // IDEMPOTENCY CHECK: upsert so retries never duplicate
  const { data, error } = await supabase
    .from('applications')
    .upsert(
      { job_id, candidate_id, cover_letter, status: 'applied' },
      { onConflict: 'job_id,candidate_id', ignoreDuplicates: false }
    )
    .select()
    .single();

  if (error) {
    logger.error('Application creation failed', { job_id, candidate_id, error: error.message });
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  logger.info('Application submitted', { application_id: data.id, job_id, candidate_id });
  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    data,
  });
};

// ── GET /api/applications ─────────────────────────────────
export const getApplications = async (req: Request, res: Response): Promise<void> => {
  const { job_id, candidate_id, status } = req.query;

  let query = supabase
    .from('applications')
    .select(`
      *,
      jobs (id, title, location, job_type),
      candidates (id, name, email)
    `)
    .order('applied_at', { ascending: false });

  if (job_id)       query = query.eq('job_id', job_id as string);
  if (candidate_id) query = query.eq('candidate_id', candidate_id as string);
  if (status)       query = query.eq('status', status as string);

  const { data, error } = await query;

  if (error) {
    logger.error('Failed to fetch applications', { error: error.message });
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.json({ success: true, count: data.length, data });
};

// ── GET /api/applications/:id ─────────────────────────────
export const getApplicationById = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('applications')
    .select(`*, jobs(id, title, location), candidates(id, name, email)`)
    .eq('id', req.params.id)
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Application not found' });
    return;
  }

  res.json({ success: true, data });
};

// ── PATCH /api/applications/:id/status ───────────────────
export const updateApplicationStatus = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body;

  if (!status || !statusValues.includes(status)) {
    res.status(400).json({
      success: false,
      message: `Status must be one of: ${statusValues.join(', ')}`,
    });
    return;
  }

  const { data, error } = await supabase
    .from('applications')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Application not found' });
    return;
  }

  logger.info('Application status updated', { application_id: data.id, status });
  res.json({ success: true, message: `Status updated to "${status}"`, data });
};
