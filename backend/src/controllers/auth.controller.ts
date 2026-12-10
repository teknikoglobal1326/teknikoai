import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { Student } from '../models/Student';
import { env } from '../config/env';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { AuthPayload, AuthRequest, signAccessToken, signRefreshToken } from '../middleware/auth.middleware';
import { logAudit } from '../services/audit.service';

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const isProd = env.nodeEnv === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export async function registerStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password, phone, qualification, address } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new AppError('An account with this email already exists', 409));
    }

    const studentRole = await Role.findOne({ name: 'Student' });
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone,
      role: 'Student',
      roleRef: studentRole?._id,
    });

    const enrollmentId = `CTI-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const student = await Student.create({
      userId: user._id,
      enrollmentId,
      fullName: name,
      email: user.email,
      phone,
      qualification: qualification || '',
      address: address || '',
      status: 'Active',
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    setAuthCookies(res, accessToken, refreshToken);

    await logAudit(req, 'REGISTER', 'Auth', user._id.toString(), `Student registered: ${user.email}`);

    return sendSuccess(
      res,
      {
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, avatar: user.avatar },
        student,
        accessToken,
        refreshToken,
      },
      'Registration successful',
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }
    if (!user.isActive) {
      return next(new AppError('Account is deactivated. Contact administrator.', 403));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    user.lastLogin = new Date();
    await user.save();

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    setAuthCookies(res, accessToken, refreshToken);

    const roleDoc = await Role.findOne({ name: user.role });

    await logAudit(req, 'LOGIN', 'Auth', user._id.toString(), `User logged in (${user.role})`);

    return sendSuccess(
      res,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
          permissions: roleDoc?.permissions || [],
        },
        accessToken,
        refreshToken,
      },
      'Login successful'
    );
  } catch (err) {
    next(err);
  }
}

export async function refreshAccessToken(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.body?.refreshToken || req.cookies?.refreshToken;
    if (!token) {
      return next(new AppError('Refresh token missing', 401));
    }

    const decoded = jwt.verify(token, env.jwtRefreshSecret) as AuthPayload;
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive || user.tokenVersion !== decoded.tokenVersion) {
      return next(new AppError('Invalid refresh session', 401));
    }

    const accessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    setAuthCookies(res, accessToken, newRefreshToken);

    return sendSuccess(res, { accessToken, refreshToken: newRefreshToken }, 'Token refreshed');
  } catch (err) {
    return next(new AppError('Invalid or expired refresh token', 401));
  }
}

export async function logout(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    if (req.user) {
      await logAudit(req, 'LOGOUT', 'Auth', req.user._id.toString(), 'User logged out');
    }
    return sendSuccess(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401));
    }
    const student = req.user.role === 'Student'
      ? await Student.findOne({ $or: [{ userId: req.user._id }, { email: req.user.email }] })
          .populate('course')
          .populate('batch')
      : null;

    return sendSuccess(
      res,
      {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          phone: req.user.phone,
          role: req.user.role,
          avatar: req.user.avatar,
          permissions: req.permissions || [],
        },
        student,
      },
      'Profile fetched'
    );
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    const { name, phone, avatar, address, qualification } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { ...(name ? { name } : {}), ...(phone ? { phone } : {}), ...(avatar !== undefined ? { avatar } : {}) },
      { new: true }
    );

    if (req.user.role === 'Student') {
      await Student.findOneAndUpdate(
        { $or: [{ userId: req.user._id }, { email: req.user.email }] },
        {
          ...(name ? { fullName: name } : {}),
          ...(phone ? { phone } : {}),
          ...(avatar !== undefined ? { photo: avatar } : {}),
          ...(address !== undefined ? { address } : {}),
          ...(qualification !== undefined ? { qualification } : {}),
        }
      );
    }

    return sendSuccess(res, updatedUser, 'Profile updated');
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) return next(new AppError('Not authenticated', 401));
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return next(new AppError('Valid current password and new password (min 6 chars) required', 400));
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) return next(new AppError('User not found', 404));

    const match = await user.comparePassword(currentPassword);
    if (!match) return next(new AppError('Current password is incorrect', 400));

    user.password = newPassword;
    user.tokenVersion += 1;
    await user.save();

    await logAudit(req, 'CHANGE_PASSWORD', 'Auth', user._id.toString(), 'Password changed');
    return sendSuccess(res, null, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
}
