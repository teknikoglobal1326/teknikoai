import { NextFunction, Request, Response } from 'express';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { Banner } from '../models/Banner';
import { Course } from '../models/Course';
import { CourseCategory } from '../models/CourseCategory';
import { Trainer } from '../models/Trainer';
import { Testimonial } from '../models/Testimonial';
import { Blog } from '../models/Blog';
import { Event } from '../models/Event';
import { Gallery } from '../models/Gallery';
import { Placement } from '../models/Placement';
import { Page } from '../models/Page';
import { Student } from '../models/Student';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { logAudit } from '../services/audit.service';

export async function getSettings(_req: Request, res: Response, next: NextFunction) {
  try {
    let settings = await WebsiteSettings.findOne();
    if (!settings) {
      settings = await WebsiteSettings.create({});
    }
    return sendSuccess(res, settings, 'Settings fetched');
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req: Request, res: Response, next: NextFunction) {
  try {
    let settings = await WebsiteSettings.findOne();
    if (!settings) {
      settings = await WebsiteSettings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }
    await logAudit(req, 'UPDATE', 'WebsiteSettings', settings._id.toString(), 'Updated website settings');
    return sendSuccess(res, settings, 'Website settings updated');
  } catch (err) {
    next(err);
  }
}

export async function updateHomepageSections(req: Request, res: Response, next: NextFunction) {
  try {
    const { homepageSections } = req.body;
    if (!Array.isArray(homepageSections)) {
      return next(new AppError('homepageSections array is required', 400));
    }
    let settings = await WebsiteSettings.findOne();
    if (!settings) settings = await WebsiteSettings.create({});
    settings.homepageSections = homepageSections;
    await settings.save();
    await logAudit(req, 'UPDATE_SECTIONS', 'Homepage', settings._id.toString(), 'Updated homepage sections');
    return sendSuccess(res, settings.homepageSections, 'Homepage sections updated');
  } catch (err) {
    next(err);
  }
}

export async function getPublicBootstrap(_req: Request, res: Response, next: NextFunction) {
  try {
    const [
      settings,
      banners,
      featuredCourses,
      categories,
      trainers,
      testimonials,
      events,
      blogs,
      gallery,
      placements,
      totalStudents,
      totalCourses,
      totalTrainers,
    ] = await Promise.all([
      WebsiteSettings.findOne(),
      Banner.find({ isActive: true }).sort({ order: 1, createdAt: -1 }),
      Course.find({ isActive: true }).populate('category', 'name slug').populate('trainer', 'name photo designation').sort({ isFeatured: -1, createdAt: -1 }).limit(8),
      CourseCategory.find({ isActive: true }).sort({ order: 1, name: 1 }),
      Trainer.find({ status: 'Active' }).limit(8),
      Testimonial.find({ isActive: true }).sort({ isFeatured: -1, order: 1 }).limit(8),
      Event.find({ status: 'Active' }).sort({ eventDate: 1 }).limit(4),
      Blog.find({ status: 'Published' }).sort({ publishedAt: -1, createdAt: -1 }).limit(4),
      Gallery.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).limit(8),
      Placement.find({ status: 'Open' }).limit(6),
      Student.countDocuments({ status: { $ne: 'Archived' } }),
      Course.countDocuments({ isActive: true }),
      Trainer.countDocuments({ status: 'Active' }),
    ]);

    const projectsPage = await Page.findOne({ slug: 'projects', isPublished: true });
    const faqsPage = await Page.findOne({ slug: 'faqs', isPublished: true });
    const infrastructurePage = await Page.findOne({ slug: 'infrastructure', isPublished: true });

    return sendSuccess(
      res,
      {
        settings,
        banners,
        featuredCourses,
        categories,
        trainers,
        testimonials,
        events,
        blogs,
        gallery,
        placements,
        projectsPage,
        faqsPage,
        infrastructurePage,
        liveCounts: { totalStudents, totalCourses, totalTrainers },
      },
      'Homepage bootstrap data fetched'
    );
  } catch (err) {
    next(err);
  }
}
