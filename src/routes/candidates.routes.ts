import { Router } from 'express';
import {
  createCandidate,
  getCandidates,
  getCandidateById,
  addCandidateSkill,
} from '../controllers/candidates.controller';

const router: Router = Router();

router.post('/',              createCandidate);
router.get('/',               getCandidates);
router.get('/:id',            getCandidateById);
router.post('/:id/skills',    addCandidateSkill);

export default router;
