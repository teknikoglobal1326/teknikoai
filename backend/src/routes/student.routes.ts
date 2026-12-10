import { Router } from 'express';
import {
  createStudent,
  deleteOrArchiveStudent,
  exportStudentsCsv,
  getMyStudentPortal,
  getStudentProfile,
  listStudents,
  updateStudent,
} from '../controllers/student.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/portal/me', authenticate, authorizeRoles('Student'), getMyStudentPortal);
router.get('/export/csv', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), exportStudentsCsv);
router.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), listStudents);
router.get('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), getStudentProfile);
router.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createStudent);
router.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateStudent);
router.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), deleteOrArchiveStudent);

export default router;
