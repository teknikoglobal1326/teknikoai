import { Router } from 'express';
import { getDashboardAnalytics, getReportsSummary } from '../controllers/dashboard.controller';
import {
  createUser,
  deleteUser,
  listAuditLogs,
  listRolesAndPermissions,
  listUsers,
  updateRolePermissions,
  updateUser,
} from '../controllers/user.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';

export const dashboardRouter = Router();
dashboardRouter.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), getDashboardAnalytics);
dashboardRouter.get('/reports', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), getReportsSummary);

export const userRouter = Router();
userRouter.get('/roles/all', authenticate, authorizeRoles('Super Admin', 'Admin'), listRolesAndPermissions);
userRouter.put('/roles/:id', authenticate, authorizeRoles('Super Admin', 'Admin'), updateRolePermissions);
userRouter.get('/audit-logs', authenticate, authorizeRoles('Super Admin', 'Admin'), listAuditLogs);
userRouter.get('/', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), listUsers);
userRouter.post('/', authenticate, authorizeRoles('Super Admin', 'Admin'), createUser);
userRouter.put('/:id', authenticate, authorizeRoles('Super Admin', 'Admin'), updateUser);
userRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin'), deleteUser);
