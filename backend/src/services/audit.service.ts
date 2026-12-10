import { Request } from 'express';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth.middleware';

export async function logAudit(
  req: Request,
  action: string,
  module: string,
  targetId: string | string[] = '',
  details = ''
) {
  try {
    const authReq = req as AuthRequest;
    await AuditLog.create({
      actor: authReq.user?._id,
      actorName: authReq.user?.name || 'Public / System',
      actorEmail: authReq.user?.email || '',
      actorRole: authReq.user?.role || '',
      action,
      module,
      targetId: Array.isArray(targetId) ? targetId.join(',') : targetId,
      details,
      ipAddress: req.ip || req.socket.remoteAddress || '',
    });
  } catch (err) {
    console.error('[AuditLog Error]', (err as Error).message);
  }
}
