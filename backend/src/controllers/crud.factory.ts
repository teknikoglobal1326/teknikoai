import { NextFunction, Request, Response } from 'express';
import { Model, PopulateOptions } from 'mongoose';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { escapeRegex, slugify } from '../utils/slugify';
import { logAudit } from '../services/audit.service';

interface CrudConfig {
  model: Model<any>;
  name: string;
  searchFields?: string[];
  filterFields?: string[];
  populate?: (string | PopulateOptions)[];
  defaultSortField?: string;
  defaultSortOrder?: 1 | -1;
  slugFromField?: string;
  publicFilter?: Record<string, unknown>;
}

export function createCrudController(config: CrudConfig) {
  const {
    model,
    name,
    searchFields = ['title', 'name'],
    filterFields = ['status', 'isActive', 'category'],
    populate = [],
    defaultSortField = 'createdAt',
    defaultSortOrder = -1,
    slugFromField,
    publicFilter,
  } = config;

  const list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip, search, sort } = parseQueryOptions(req, defaultSortField, defaultSortOrder);
      const query: Record<string, any> = {};

      if (publicFilter && req.query.includeInactive !== 'true') {
        Object.assign(query, publicFilter);
      }

      for (const field of filterFields) {
        const val = req.query[field];
        if (val !== undefined && val !== '' && val !== 'all') {
          if (val === 'true') query[field] = true;
          else if (val === 'false') query[field] = false;
          else query[field] = val;
        }
      }

      if (search && searchFields.length > 0) {
        const regex = new RegExp(escapeRegex(search), 'i');
        query.$or = searchFields.map((f) => ({ [f]: regex }));
      }

      let dbQuery = model.find(query).sort(sort).skip(skip).limit(limit);
      for (const pop of populate) {
        dbQuery = dbQuery.populate(pop as any);
      }

      const [items, total] = await Promise.all([dbQuery.exec(), model.countDocuments(query)]);
      return sendSuccess(res, items, `${name} list fetched`, 200, buildPaginationMeta(total, page, limit));
    } catch (err) {
      next(err);
    }
  };

  const getByIdOrSlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
      let dbQuery = isObjectId ? model.findById(id) : model.findOne({ slug: id });
      for (const pop of populate) {
        dbQuery = dbQuery.populate(pop as any);
      }
      const item = await dbQuery.exec();
      if (!item) {
        return next(new AppError(`${name} not found`, 404));
      }
      return sendSuccess(res, item, `${name} fetched`);
    } catch (err) {
      next(err);
    }
  };

  const create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = { ...req.body };
      if (slugFromField && !payload.slug && payload[slugFromField]) {
        payload.slug = `${slugify(payload[slugFromField])}-${Math.floor(100 + Math.random() * 900)}`;
      }
      const created = await model.create(payload);
      await logAudit(req, 'CREATE', name, created._id.toString(), `Created ${name}`);
      return sendSuccess(res, created, `${name} created successfully`, 201);
    } catch (err) {
      next(err);
    }
  };

  const update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const payload = { ...req.body };
      if (slugFromField && payload[slugFromField] && payload.slug === '') {
        payload.slug = slugify(payload[slugFromField]);
      }
      const updated = await model.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
      if (!updated) {
        return next(new AppError(`${name} not found`, 404));
      }
      await logAudit(req, 'UPDATE', name, id, `Updated ${name}`);
      return sendSuccess(res, updated, `${name} updated successfully`);
    } catch (err) {
      next(err);
    }
  };

  const remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const deleted = await model.findByIdAndDelete(id);
      if (!deleted) {
        return next(new AppError(`${name} not found`, 404));
      }
      await logAudit(req, 'DELETE', name, id, `Deleted ${name}`);
      return sendSuccess(res, { id }, `${name} deleted successfully`);
    } catch (err) {
      next(err);
    }
  };

  return { list, getByIdOrSlug, create, update, remove };
}
