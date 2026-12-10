import { Router } from 'express';
import {
  convertAdmissionToStudent,
  listAdmissions,
  submitAdmission,
  updateAdmissionStatus,
} from '../controllers/admission.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { admissionSchema } from '../validators/schemas';

const router = Router();

router.post('/', validateBody(admissionSchema), submitAdmission);
router.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), listAdmissions);
router.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateAdmissionStatus);
router.post('/:id/convert', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager', 'Admission Staff'), convertAdmissionToStudent);

export default router;
