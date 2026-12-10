import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User, IUser } from '../models/User';
import { Role, RoleName } from '../models/Role';
import { AppError } from '../utils/apiResponse';

export interface AuthPayload {
  userId: string;
  role: RoleName;
  tokenVersion: number;
}

export interface AuthRequest extends Request {
  user?: IUser;
  permissions?: string[];
}

export function signAccessToken(user: IUser): string {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}

export function signRefreshToken(user: IUser): string {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion,
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'] }
  );
}

export async function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    let token = '';
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AppError('Authentication required', 401));
    }

    const decoded = jwt.verify(token, env.jwtAccessSecret) as AuthPayload;
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return next(new AppError('User account not found or inactive', 401));
    }
    if (user.tokenVersion !== decoded.tokenVersion) {
      return next(new AppError('Session invalidated, please login again', 401));
    }

    const roleDoc = await Role.findOne({ name: user.role });
    req.user = user;
    req.permissions = roleDoc?.permissions || [];
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(new AppError('Access token expired', 401));
    }
    return next(new AppError('Invalid authentication token', 401));
  }
}

export function authorizeRoles(...allowedRoles: RoleName[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (req.user.role === 'Super Admin' || allowedRoles.includes(req.user.role)) {
      return next();
    }
    return next(new AppError('Forbidden: insufficient role privileges', 403));
  };
}

export function authorizePermission(permissionKey: string) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (req.user.role === 'Super Admin' || req.user.role === 'Admin') {
      return next();
    }
    if (req.permissions?.includes('*') || req.permissions?.includes(permissionKey)) {
      return next();
    }
    return next(new AppError(`Forbidden: missing permission (${permissionKey})`, 403));
  };
}

export const ADMIN_PANEL_ROLES: RoleName[] = [
  'Super Admin',
  'Admin',
  'Manager',
  'Admission Staff',
  'Trainer',
];
