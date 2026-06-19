import { Router } from 'express';
import { createSkill, getSkills } from '../controllers/skills.controller';

const router: Router = Router();

router.post('/', createSkill);
router.get('/',  getSkills);

export default router;
