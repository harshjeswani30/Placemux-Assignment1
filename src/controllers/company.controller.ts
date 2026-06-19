import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { supabase } from '../config/supabase';
import { logger } from '../utils/logger';
import { AuthRequest } from '../middleware/auth';

// ── Validation Schemas ──────────────────────────────────────

const signupSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const profileSchema = z.object({
  industry: z.string().optional(),
  website: z.string().url('Invalid website URL').optional(),
  description: z.string().optional(),
  logo_url: z.string().url().optional(),
});

const kycSchema = z.object({
  gstNumber: z.string().min(1, 'GST number is required'),
  panNumber: z.string().min(1, 'PAN number is required'),
});

// ── POST /api/company/signup ────────────────────────────────

export const signup = async (req: Request, res: Response): Promise<void> => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { companyName, email, password, phone } = parsed.data;

  // Check if email already exists
  const { data: existing } = await supabase
    .from('companies')
    .select('id')
    .eq('email', email)
    .single();

  if (existing) {
    res.status(409).json({ success: false, message: 'Email already registered' });
    return;
  }

  const password_hash = await bcrypt.hash(password, 12);

  const { data, error } = await supabase
    .from('companies')
    .insert({ name: companyName, email, password_hash, phone })
    .select('id, name, email, created_at')
    .single();

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  logger.info('Company registered', { companyId: data.id, email: data.email });
  res.status(201).json({
    success: true,
    companyId: data.id,
    message: 'Company registered successfully',
    data: { id: data.id, name: data.name, email: data.email, created_at: data.created_at },
  });
};

// ── POST /api/company/login ─────────────────────────────────

export const login = async (req: Request, res: Response): Promise<void> => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { email, password } = parsed.data;

  const { data: company, error } = await supabase
    .from('companies')
    .select('id, name, email, password_hash')
    .eq('email', email)
    .single();

  if (error || !company) {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
    return;
  }

  const isValid = await bcrypt.compare(password, company.password_hash);
  if (!isValid) {
    res.status(401).json({ success: false, message: 'Invalid email or password' });
    return;
  }

  const token = jwt.sign(
    { id: company.id, email: company.email },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );

  logger.info('Company login', { companyId: company.id, email: company.email });
  res.json({
    success: true,
    message: 'Login successful',
    token,
    data: { id: company.id, name: company.name, email: company.email },
  });
};

// ── POST /api/company/profile ───────────────────────────────

export const createOrUpdateProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const parsed = profileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const companyId = req.company!.id;

  // Upsert profile (insert or update if already exists)
  const { data, error } = await supabase
    .from('company_profiles')
    .upsert(
      { company_id: companyId, ...parsed.data, updated_at: new Date().toISOString() },
      { onConflict: 'company_id' }
    )
    .select()
    .single();

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  logger.info('Company profile saved', { companyId });
  res.status(201).json({
    success: true,
    message: 'Company profile saved successfully',
    data,
  });
};

// ── GET /api/company/profile ────────────────────────────────

export const getProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { data, error } = await supabase
    .from('company_profiles')
    .select('*')
    .eq('company_id', req.company!.id)
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Profile not found' });
    return;
  }

  res.json({ success: true, data });
};

// ── POST /api/company/kyc ───────────────────────────────────

export const submitKyc = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const parsed = kycSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const companyId = req.company!.id;

  const { data, error } = await supabase
    .from('company_kyc')
    .upsert(
      {
        company_id: companyId,
        gst_number: parsed.data.gstNumber,
        pan_number: parsed.data.panNumber,
        status: 'pending',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'company_id' }
    )
    .select()
    .single();

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  logger.info('KYC submitted', { companyId, status: 'pending' });
  res.status(201).json({
    success: true,
    message: 'KYC details submitted successfully',
    data,
  });
};

// ── GET /api/company/kyc ────────────────────────────────────

export const getKyc = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const { data, error } = await supabase
    .from('company_kyc')
    .select('*')
    .eq('company_id', req.company!.id)
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'KYC not submitted yet' });
    return;
  }

  res.json({ success: true, data });
};

// ── GET /api/company/me ─────────────────────────────────────

export const getMe = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  const companyId = req.company!.id;

  const [companyRes, profileRes, kycRes] = await Promise.all([
    supabase
      .from('companies')
      .select('id, name, email, phone, is_verified, created_at')
      .eq('id', companyId)
      .single(),
    supabase
      .from('company_profiles')
      .select('*')
      .eq('company_id', companyId)
      .single(),
    supabase
      .from('company_kyc')
      .select('id, gst_number, pan_number, status, submitted_at')
      .eq('company_id', companyId)
      .single(),
  ]);

  if (companyRes.error || !companyRes.data) {
    res.status(404).json({ success: false, message: 'Company not found' });
    return;
  }

  res.json({
    success: true,
    data: {
      company: companyRes.data,
      profile: profileRes.data ?? null,
      kyc: kycRes.data ?? null,
    },
  });
};
