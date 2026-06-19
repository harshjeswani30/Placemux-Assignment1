import { Request, Response } from 'express';
import { z } from 'zod';
import { supabase } from '../config/supabase';

const skillSchema = z.object({
  name: z.string().min(1, 'Skill name is required'),
  category: z.string().optional(),
});

// POST /api/skills
export const createSkill = async (req: Request, res: Response): Promise<void> => {
  const parsed = skillSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const { data, error } = await supabase
    .from('skills')
    .insert(parsed.data)
    .select()
    .single();

  if (error) {
    res.status(error.code === '23505' ? 409 : 500).json({
      success: false,
      message: error.code === '23505' ? 'Skill already exists' : error.message,
    });
    return;
  }

  res.status(201).json({ success: true, message: 'Skill created', data });
};

// GET /api/skills
export const getSkills = async (req: Request, res: Response): Promise<void> => {
  const { category } = req.query;

  let query = supabase.from('skills').select('*').order('name');
  if (category) query = query.ilike('category', `%${category}%`);

  const { data, error } = await query;

  if (error) {
    res.status(500).json({ success: false, message: error.message });
    return;
  }

  res.json({ success: true, count: data.length, data });
};
