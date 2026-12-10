import { NextFunction, Request, Response } from 'express';
import { Course } from '../models/Course';
import { CourseCategory } from '../models/CourseCategory';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex, slugify } from '../utils/slugify';
import { logAudit } from '../services/audit.service';

export async function listCategories(req: Request, res: Response, next: NextFunction) {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter: Record<string, any> = includeInactive ? {} : { isActive: true };
    if (req.query.search) {
      filter.name = new RegExp(escapeRegex(String(req.query.search)), 'i');
    }
    const categories = await CourseCategory.find(filter).sort({ order: 1, name: 1 });
    const counts = await Course.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', courseCount: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.courseCount]));

    const enriched = categories.map((cat) => ({
      ...cat.toObject(),
      courseCount: countMap.get(cat._id.toString()) || 0,
    }));

    return sendSuccess(res, enriched, 'Categories fetched');
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.name) payload.slug = slugify(payload.name);
    const created = await CourseCategory.create(payload);
    await logAudit(req, 'CREATE', 'Category', created._id.toString(), `Created category ${created.name}`);
    return sendSuccess(res, created, 'Category created', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = { ...req.body };
    if (payload.name && payload.slug === '') payload.slug = slugify(payload.name);
    const updated = await CourseCategory.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!updated) return next(new AppError('Category not found', 404));
    await logAudit(req, 'UPDATE', 'Category', updated._id.toString(), `Updated category ${updated.name}`);
    return sendSuccess(res, updated, 'Category updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const courseCount = await Course.countDocuments({ category: req.params.id });
    if (courseCount > 0) {
      return next(new AppError(`Cannot delete category linked to ${courseCount} course(s)`, 400));
    }
    const deleted = await CourseCategory.findByIdAndDelete(req.params.id);
    if (!deleted) return next(new AppError('Category not found', 404));
    await logAudit(req, 'DELETE', 'Category', req.params.id, `Deleted category ${deleted.name}`);
    return sendSuccess(res, { id: req.params.id }, 'Category deleted');
  } catch (err) {
    next(err);
  }
}

export async function listCourses(req: Request, res: Response, next: NextFunction) {
  try {
    const { page, limit, skip, search, sort } = parseQueryOptions(req, 'createdAt', -1);
    const query: Record<string, any> = {};

    if (req.query.includeInactive !== 'true') {
      query.isActive = true;
    }
    if (req.query.isFeatured === 'true') {
      query.isFeatured = true;
    }
    if (req.query.level && req.query.level !== 'all') {
      query.level = req.query.level;
    }
    if (req.query.mode && req.query.mode !== 'all') {
      query.mode = req.query.mode;
    }
    if (req.query.category && req.query.category !== 'all') {
      const catVal = String(req.query.category);
      if (/^[0-9a-fA-F]{24}$/.test(catVal)) {
        query.category = catVal;
      } else {
        const cat = await CourseCategory.findOne({ slug: catVal });
        if (cat) query.category = cat._id;
        else return sendSuccess(res, [], 'Courses fetched', 200, buildPaginationMeta(0, page, limit));
      }
    }
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      query.$or = [{ name: regex }, { shortDescription: regex }, { fullDescription: regex }];
    }

    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate('category', 'name slug icon')
        .populate('trainer', 'name photo designation qualification experience')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Course.countDocuments(query),
    ]);

    return sendSuccess(res, courses, 'Courses fetched', 200, buildPaginationMeta(total, page, limit));
  } catch (err) {
    next(err);
  }
}

export async function getCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const idStr = String(id);
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(idStr);
    const course = await Course.findOne(isObjectId ? { _id: idStr } : { slug: idStr })
      .populate('category', 'name slug icon')
      .populate('trainer', 'name photo designation qualification experience skills bio socialLinks');
    if (!course) return next(new AppError('Course not found', 404));
    return sendSuccess(res, course, 'Course fetched');
  } catch (err) {
    next(err);
  }
}

export async function createCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.name) payload.slug = slugify(payload.name);
    const created = await Course.create(payload);
    await logAudit(req, 'CREATE', 'Course', created._id.toString(), `Created course ${created.name}`);
    return sendSuccess(res, created, 'Course created', 201);
  } catch (err) {
    next(err);
  }
}

export async function updateCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const payload = { ...req.body };
    if (payload.name && payload.slug === '') payload.slug = slugify(payload.name);
    const updated = await Course.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!updated) return next(new AppError('Course not found', 404));
    await logAudit(req, 'UPDATE', 'Course', updated._id.toString(), `Updated course ${updated.name}`);
    return sendSuccess(res, updated, 'Course updated');
  } catch (err) {
    next(err);
  }
}

export async function deleteCourse(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) return next(new AppError('Course not found', 404));
    await logAudit(req, 'DELETE', 'Course', req.params.id, `Deleted course ${deleted.name}`);
    return sendSuccess(res, { id: req.params.id }, 'Course deleted');
  } catch (err) {
    next(err);
  }
}
