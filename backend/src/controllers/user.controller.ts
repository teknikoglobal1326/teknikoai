import { NextFunction, Request, Response } from 'express';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { Permission } from '../models/Permission';
import { AuditLog } from '../models/AuditLog';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';
import { logAudit } from '../services/audit.service';

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'createdAt', -1);
    const query: Record<string, any> = {};
    if (req.query.role && req.query.role !== 'all') query.role = req.query.role;
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(query).sort(sort).skip(skip).limit(limit),
      User.countDocuments(query),
    ]);

    return sendSuccess(res, users, 'Users fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function createUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password, phone, role, isActive } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return next(new AppError('Email already exists', 409));

    const roleDoc = await Role.findOne({ name: role });
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: password || 'Admin@123',
      phone,
      role: role || 'Admission Staff',
      roleRef: roleDoc?._id,
      isActive: isActive !== undefined ? isActive : true,
    });

    await logAudit(req, 'CREATE', 'User', user._id.toString(), `Created user ${user.email} (${user.role})`);
    return sendSuccess(
      res,
      { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive },
      'User created',
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, phone, role, isActive, password } = req.body;
    const user = await User.findById(req.params.id).select('+password');
    if (!user) return next(new AppError('User not found', 404));

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role) {
      user.role = role;
      const roleDoc = await Role.findOne({ name: role });
      user.roleRef = roleDoc?._id;
    }
    if (isActive !== undefined) user.isActive = isActive;
    if (password && String(password).length >= 6) {
      user.password = password;
      user.tokenVersion += 1;
    }

    await user.save();
    await logAudit(req, 'UPDATE', 'User', user._id.toString(), `Updated user ${user.email}`);
    return sendSuccess(
      res,
      { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, isActive: user.isActive },
      'User updated'
    );
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return next(new AppError('User not found', 404));
    await logAudit(req, 'DELETE', 'User', req.params.id, `Deleted user ${deleted.email}`);
    return sendSuccess(res, { id: req.params.id }, 'User deleted');
  } catch (err) {
    next(err);
  }
}

export async function listRolesAndPermissions(_req: Request, res: Response, next: NextFunction) {
  try {
    const [roles, permissions] = await Promise.all([Role.find().sort({ name: 1 }), Permission.find().sort({ module: 1 })]);
    return sendSuccess(res, { roles, permissions }, 'Roles and permissions fetched');
  } catch (err) {
    next(err);
  }
}

export async function updateRolePermissions(req: Request, res: Response, next: NextFunction) {
  try {
    const role = await Role.findByIdAndUpdate(
      req.params.id,
      { permissions: req.body.permissions, description: req.body.description },
      { new: true }
    );
    if (!role) return next(new AppError('Role not found', 404));
    await logAudit(req, 'UPDATE_ROLE', 'Role', role._id.toString(), `Updated permissions for ${role.name}`);
    return sendSuccess(res, role, 'Role permissions updated');
  } catch (err) {
    next(err);
  }
}

export async function listAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip } = parseQueryOptions(req, 'createdAt', -1);
    const [logs, total] = await Promise.all([
      AuditLog.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
      AuditLog.countDocuments(),
    ]);
    return sendSuccess(res, logs, 'Audit logs fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}
