import { Request, Response, NextFunction } from 'express';
import { Page, VISUAL_SECTION } from '../models/Page';
import { isVisualDesign, isPublishableDesign } from '../utils/visualDesign';
import { AppError } from '../utils/apiResponse';

// Translate the virtual API property to the existing sections[].body string.
// Existing status-only updates leave the stored design completely untouched.
export async function preparePageDesign(req: Request, _res: Response, next: NextFunction) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw new AppError('Invalid page payload');
    const input = req.body as Record<string, unknown>;
    const allowed = ['title','slug','subtitle','heroImage','content','sections','seoTitle','seoDescription','isPublished','visualDesign'];
    const body: Record<string, unknown> = {};
    for (const key of allowed) if (Object.prototype.hasOwnProperty.call(input,key)) body[key] = input[key];
    const hasDesign = Object.prototype.hasOwnProperty.call(body, 'visualDesign');
    const design = body.visualDesign;
    delete body.visualDesign;
    if (hasDesign && design !== null && !isVisualDesign(design)) throw new AppError('Invalid or oversized visual design');
    if ('sections' in body && (!Array.isArray(body.sections) || body.sections.some(s => !s || typeof s !== 'object' || s.heading === VISUAL_SECTION))) throw new AppError('Invalid page sections');
    if (hasDesign || 'sections' in body || body.isPublished === true) {
      const existing = req.method === 'PUT' ? await Page.findById(String(req.params.id)).select('sections').lean() : null;
      if (req.method === 'PUT' && !existing) throw new AppError('Page not found',404);
      const old = existing?.sections || [];
      const marker = old.find(s => s.heading === VISUAL_SECTION);
      if (body.isPublished === true) {
        const nextDesign = hasDesign ? design : marker ? JSON.parse(marker.body) : null;
        if (nextDesign && !isPublishableDesign(nextDesign)) throw new AppError('Add at least one valid visual element before publishing');
      }
      if (!hasDesign && !('sections' in body)) { req.body = body; next(); return; }
      const sections = (Array.isArray(body.sections) ? body.sections : old.filter(s => s.heading !== VISUAL_SECTION)).slice();
      if (hasDesign && design !== null) sections.push({ heading:VISUAL_SECTION, body:JSON.stringify(design), image:'', items:[] });
      else if (!hasDesign && marker) sections.push(marker);
      body.sections = sections;
    }
    req.body = body;
    next();
  } catch (err) { next(err); }
}
