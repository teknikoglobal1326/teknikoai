import { Router } from 'express';
import { createBatch, deleteBatch, getBatchDetails, listBatches, updateBatch } from '../controllers/batch.controller';
import {
  getAttendanceHistoryAndReport,
  getBatchAttendanceByDate,
  markOrUpdateAttendance,
} from '../controllers/attendance.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';

export const batchRouter = Router();
batchRouter.get('/', listBatches);
batchRouter.get('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), getBatchDetails);
batchRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createBatch);
batchRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateBatch);
batchRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), deleteBatch);

export const attendanceRouter = Router();
attendanceRouter.get('/sheet', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), getBatchAttendanceByDate);
attendanceRouter.get('/report', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), getAttendanceHistoryAndReport);
attendanceRouter.post('/mark', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), markOrUpdateAttendance);
