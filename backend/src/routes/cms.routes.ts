import { Router } from 'express';
import { createCrudController } from '../controllers/crud.factory';
import { Trainer } from '../models/Trainer';
import { Testimonial } from '../models/Testimonial';
import { Gallery } from '../models/Gallery';
import { Blog } from '../models/Blog';
import { Event } from '../models/Event';
import { Banner } from '../models/Banner';
import { Page } from '../models/Page';
import { ContactMessage } from '../models/ContactMessage';
import { Newsletter } from '../models/Newsletter';
import { Notification } from '../models/Notification';
import { ADMIN_PANEL_ROLES, authenticate, authorizeRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { contactSchema, newsletterSchema } from '../validators/schemas';
import { getPublicBootstrap, getSettings, updateHomepageSections, updateSettings } from '../controllers/settings.controller';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { preparePageDesign } from '../middleware/pageDesign.middleware';
import { buildPaginationMeta, parseQueryOptions } from '../utils/pagination';
import { escapeRegex } from '../utils/slugify';

function makeCrudRouter(ctrl: ReturnType<typeof createCrudController>, publicRead = true) {
  const r = Router();
  if (publicRead) {
    r.get('/', ctrl.list);
    r.get('/:id', ctrl.getByIdOrSlug);
  } else {
    r.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), ctrl.list);
    r.get('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), ctrl.getByIdOrSlug);
  }
  r.post('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), ctrl.create);
  r.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), ctrl.update);
  r.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), ctrl.remove);
  return r;
}

export const trainerRouter = makeCrudRouter(
  createCrudController({
    model: Trainer,
    name: 'Trainer',
    searchFields: ['name', 'email', 'qualification', 'designation'],
    filterFields: ['status'],
    populate: [{ path: 'assignedCourses', select: 'name slug' }],
  })
);

export const testimonialRouter = makeCrudRouter(
  createCrudController({
    model: Testimonial,
    name: 'Testimonial',
    searchFields: ['studentName', 'courseName', 'company', 'quote'],
    filterFields: ['isActive', 'isFeatured'],
    defaultSortField: 'order',
    defaultSortOrder: 1,
  })
);

export const galleryRouter = makeCrudRouter(
  createCrudController({
    model: Gallery,
    name: 'Gallery',
    searchFields: ['title', 'album', 'caption'],
    filterFields: ['album', 'mediaType', 'isActive'],
    defaultSortField: 'order',
    defaultSortOrder: 1,
  })
);

export const blogRouter = makeCrudRouter(
  createCrudController({
    model: Blog,
    name: 'Blog',
    searchFields: ['title', 'excerpt', 'category', 'content'],
    filterFields: ['status', 'category'],
    slugFromField: 'title',
  })
);

export const eventRouter = makeCrudRouter(
  createCrudController({
    model: Event,
    name: 'Event',
    searchFields: ['title', 'venue', 'category', 'description'],
    filterFields: ['status', 'category'],
    defaultSortField: 'eventDate',
    defaultSortOrder: 1,
    slugFromField: 'title',
  })
);

export const bannerRouter = makeCrudRouter(
  createCrudController({
    model: Banner,
    name: 'Banner',
    searchFields: ['title', 'heading', 'description'],
    filterFields: ['isActive'],
    defaultSortField: 'order',
    defaultSortOrder: 1,
  })
);

// Page reads are public only for published pages. Admin list/detail require an existing admin session.
const pageCtrl = createCrudController({ model: Page, name: 'Page', searchFields: ['title','slug','subtitle'], filterFields: ['isPublished'], slugFromField: 'title' });
export const pageRouter = Router();
const pageAdmin = authorizeRoles(...ADMIN_PANEL_ROLES);
pageRouter.get('/visual-builder-capabilities', authenticate, pageAdmin, (_req,res) => { sendSuccess(res,{version:1,styleRevision:4},'Visual builder available'); });
pageRouter.get('/', (req,res,next) => {
  if (req.query.includeInactive === 'true') return authenticate(req,res,err => { if (err) return next(err); pageAdmin(req,res,err2 => { if (err2) return next(err2); void pageCtrl.list(req,res,next); }); });
  // Do not allow public callers to override the published filter.
  void (async () => { try {
    const {page,limit,skip,search,sort}=parseQueryOptions(req);
    const query:Record<string,unknown>={isPublished:true};
    if(search){const re=new RegExp(escapeRegex(search),'i');query.$or=['title','slug','subtitle'].map(k=>({[k]:re}));}
    const [items,total]=await Promise.all([Page.find(query).sort(sort).skip(skip).limit(limit),Page.countDocuments(query)]);
    sendSuccess(res,items,'Page list fetched',200,buildPaginationMeta(total,page,limit));
  } catch(err){next(err);} })();
});
pageRouter.get('/:id', (req,res,next) => {
  if (req.query.includeInactive === 'true') return authenticate(req,res,err => { if(err)return next(err);pageAdmin(req,res,err2=>{if(err2)return next(err2);void pageCtrl.getByIdOrSlug(req,res,next);}); });
  void (async()=>{try{const id=String(req.params.id);const item=await Page.findOne({isPublished:true,...(/^[0-9a-f]{24}$/i.test(id)?{_id:id}:{slug:id})});if(!item)throw new AppError('Page not found',404);sendSuccess(res,item,'Page fetched');}catch(err){next(err);}})();
});
pageRouter.post('/',authenticate,pageAdmin,preparePageDesign,pageCtrl.create);
pageRouter.put('/:id',authenticate,pageAdmin,preparePageDesign,pageCtrl.update);
pageRouter.delete('/:id',authenticate,authorizeRoles('Super Admin','Admin','Manager'),pageCtrl.remove);

const contactCtrl = createCrudController({
  model: ContactMessage,
  name: 'ContactMessage',
  searchFields: ['name', 'email', 'subject', 'message'],
  filterFields: ['status'],
});
export const contactRouter = Router();
contactRouter.post('/', validateBody(contactSchema), contactCtrl.create);
contactRouter.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), contactCtrl.list);
contactRouter.put('/:id', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), contactCtrl.update);
contactRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), contactCtrl.remove);

const newsletterCtrl = createCrudController({
  model: Newsletter,
  name: 'Newsletter',
  searchFields: ['email', 'name'],
  filterFields: ['isSubscribed'],
});
export const newsletterRouter = Router();
newsletterRouter.post('/', validateBody(newsletterSchema), async (req, res, next) => {
  try {
    const existing = await Newsletter.findOne({ email: req.body.email.toLowerCase() });
    if (existing) {
      existing.isSubscribed = true;
      if (req.body.name) existing.name = req.body.name;
      await existing.save();
      return sendSuccess(res, existing, 'Subscribed to newsletter successfully');
    }
    const sub = await Newsletter.create(req.body);
    return sendSuccess(res, sub, 'Subscribed to newsletter successfully', 201);
  } catch (err) {
    next(err);
  }
});
newsletterRouter.get('/', authenticate, authorizeRoles(...ADMIN_PANEL_ROLES), newsletterCtrl.list);
newsletterRouter.delete('/:id', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), newsletterCtrl.remove);

export const notificationRouter = makeCrudRouter(
  createCrudController({
    model: Notification,
    name: 'Notification',
    searchFields: ['title', 'message'],
    filterFields: ['type', 'isBroadcastToStudents'],
  }),
  false
);

export const settingsRouter = Router();
settingsRouter.get('/', getSettings);
settingsRouter.get('/bootstrap', getPublicBootstrap);
settingsRouter.put('/', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), updateSettings);
settingsRouter.put('/homepage-sections', authenticate, authorizeRoles('Super Admin', 'Admin', 'Manager'), updateHomepageSections);
