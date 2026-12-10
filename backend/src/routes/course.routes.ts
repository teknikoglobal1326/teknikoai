import { Router } from 'express';
import {
  createCategory,
  createCourse,
  deleteCategory,
  deleteCourse,
  getCourse,
  listCategories,
  listCourses,
  updateCategory,
  updateCourse,
} from '../controllers/course.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';

export const categoryRouter = Router();
categoryRouter.get('/', listCategories);
categoryRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createCategory);
categoryRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateCategory);
categoryRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), deleteCategory);

export const courseRouter = Router();
courseRouter.get('/', listCourses);
courseRouter.get('/:id', getCourse);
courseRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createCourse);
courseRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateCourse);
courseRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), deleteCourse);
