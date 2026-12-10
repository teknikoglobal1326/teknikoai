import { NextFunction, Request, Response, Router } from 'express';
import { resolveUploadedFileUrl, uploadMiddleware } from '../middleware/upload.middleware';
import { AppError, sendSuccess } from '../utils/apiResponse';

const router = Router();

router.post('/single', uploadMiddleware.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) return next(new AppError('No file provided', 400));
    const url = await resolveUploadedFileUrl(req.file);
    return sendSuccess(res, { url, originalName: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size }, 'File uploaded', 201);
  } catch (err) {
    next(err);
  }
});

router.post('/multiple', uploadMiddleware.array('files', 10), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) return next(new AppError('No files provided', 400));
    const uploaded = await Promise.all(
      files.map(async (f) => ({
        url: await resolveUploadedFileUrl(f),
        originalName: f.originalname,
        mimeType: f.mimetype,
        size: f.size,
      }))
    );
    return sendSuccess(res, uploaded, 'Files uploaded', 201);
  } catch (err) {
    next(err);
  }
});

export default router;
