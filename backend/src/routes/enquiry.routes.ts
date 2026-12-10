import { Router } from 'express';
import { deleteEnquiry, listEnquiries, submitEnquiry, updateEnquiry } from '../controllers/enquiry.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { enquirySchema } from '../validators/schemas';

const router = Router();

router.post('/', validateBody(enquirySchema), submitEnquiry);
router.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), listEnquiries);
router.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateEnquiry);
router.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), deleteEnquiry);

export default router;
