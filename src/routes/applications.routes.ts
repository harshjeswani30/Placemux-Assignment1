import { Router } from 'express';
import {
  createApplication,
  getApplications,
  getApplicationById,
  updateApplicationStatus,
} from '../controllers/applications.controller';

const router: Router = Router();

router.post('/',                   createApplication);
router.get('/',                    getApplications);
router.get('/:id',                 getApplicationById);
router.patch('/:id/status',        updateApplicationStatus);

export default router;
