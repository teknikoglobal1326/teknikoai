import { Router } from 'express';
import {
  createOrUpdateFee,
  downloadPaymentReceipt,
  listFees,
  listPayments,
  recordPayment,
} from '../controllers/fee.controller';
import {
  downloadCertificatePdf,
  generateCertificate,
  listCertificates,
  updateCertificateStatus,
  verifyCertificatePublic,
} from '../controllers/certificate.controller';
import {
  addPlacedStudent,
  applyForPlacement,
  createPlacement,
  deletePlacement,
  listPlacements,
  updatePlacement,
} from '../controllers/placement.controller';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';

export const feeRouter = Router();
feeRouter.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), listFees);
feeRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createOrUpdateFee);
feeRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createOrUpdateFee);

export const paymentRouter = Router();
paymentRouter.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), listPayments);
paymentRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), recordPayment);
paymentRouter.get('/:id/receipt', authenticate, downloadPaymentReceipt);

export const certificateRouter = Router();
certificateRouter.get('/verify/:certificateNumber', verifyCertificatePublic);
certificateRouter.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), listCertificates);
certificateRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), generateCertificate);
certificateRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updateCertificateStatus);
certificateRouter.get('/:id/pdf', authenticate, downloadCertificatePdf);

export const placementRouter = Router();
placementRouter.get('/', listPlacements);
placementRouter.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), createPlacement);
placementRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), updatePlacement);
placementRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), deletePlacement);
placementRouter.post('/:id/apply', authenticate, authorizeRoles('Student'), applyForPlacement);
placementRouter.post('/:id/placed', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), addPlacedStudent);
