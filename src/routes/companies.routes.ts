import { Router } from 'express';
import { getCompanies, getCompanyById } from '../controllers/companies.controller';

const router: Router = Router();

router.get('/',    getCompanies);
router.get('/:id', getCompanyById);

export default router;
