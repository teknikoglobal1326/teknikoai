import { Request } from 'express';

export interface QueryOptions {
  page: number;
  limit: number;
  skip: number;
  search: string;
  sort: Record<string, 1 | -1>;
}

export function parseQueryOptions(
  req: Request,
  defaultSortField = 'createdAt',
  defaultSortOrder: 1 | -1 = -1
): QueryOptions {
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '12'), 10) || 12));
  const skip = (page - 1) * limit;
  const search = String(req.query.search || '').trim();

  const sortBy = String(req.query.sortBy || defaultSortField);
  const sortOrder = String(req.query.sortOrder || (defaultSortOrder === 1 ? 'asc' : 'desc')).toLowerCase() === 'asc' ? 1 : -1;

  return {
    page,
    limit,
    skip,
    search,
    sort: { [sortBy]: sortOrder },
  };
}

export function buildPaginationMeta(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
