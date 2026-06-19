import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

// GET /api/companies
export const getCompanies = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('companies')
    .select('id, name, email, phone, is_verified, created_at, company_profiles(*)')
    .order('created_at', { ascending: false });

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.json({ success: true, count: data.length, data });
};

// GET /api/companies/:id
export const getCompanyById = async (req: Request, res: Response): Promise<void> => {
  const { data, error } = await supabase
    .from('companies')
    .select('id, name, email, phone, is_verified, created_at, company_profiles(*)')
    .eq('id', req.params.id)
    .single();

  if (error || !data) {
    res.status(404).json({ success: false, message: 'Company not found' });
    return;
  }

  res.json({ success: true, data });
};
