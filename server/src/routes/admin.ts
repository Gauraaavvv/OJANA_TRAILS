import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Router, Request, Response } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth';
import { Settings } from '../models/Settings';
import { Tour } from '../models/Tour';

const router = Router();
router.use(requireAuth);

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
      return;
    }
    cb(new Error('Only image files are allowed.'));
  },
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function generateUniqueSlug(baseText: string, excludeId?: string): Promise<string> {
  const base = slugify(baseText) || `trail-${Date.now()}`;
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await Tour.findOne({ slug: candidate }).select('_id').lean();
    if (!existing || (excludeId && String(existing._id) === excludeId)) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  cloudName: string,
  apiKey: string,
  apiSecret: string
): Promise<string> {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'ojana-trails';
  const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(signatureBase).digest('hex');

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  formData.append('file', blob);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Cloudinary upload failed: ${text}`);
  }

  const data = (await response.json()) as { secure_url: string };
  return data.secure_url;
}

// GET /api/admin/tours - returns ALL tours (active + draft)
router.get('/tours', async (_req: Request, res: Response) => {
  try {
    const tours = await Tour.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ count: tours.length, data: tours });
  } catch (error) {
    console.error('Admin fetch tours failed:', error);
    res.status(500).json({ message: 'Unable to retrieve tours.' });
  }
});

// GET /api/admin/tours/:id - returns a single tour by ID for editing
router.get('/tours/:id', async (req: Request, res: Response) => {
  try {
    const tour = await Tour.findById(req.params.id).lean();
    if (!tour) {
      res.status(404).json({ message: 'Tour not found.' });
      return;
    }
    res.status(200).json({ data: tour });
  } catch (error) {
    console.error('Admin fetch tour by id failed:', error);
    res.status(500).json({ message: 'Unable to retrieve tour.' });
  }
});

// POST /api/admin/tours - creates a new tour
router.post('/tours', async (req: Request, res: Response) => {
  try {
    const {
      title,
      slug,
      destination,
      price,
      durationDays,
      shortDescription,
      fullDescription,
      highlights,
      itinerary,
      images,
      isFeatured,
      status,
      whatsappNumber,
    } = req.body;

    if (!title || !destination || price === undefined || !durationDays || !shortDescription || !fullDescription) {
      res.status(400).json({ message: 'Missing required tour fields.' });
      return;
    }

    const finalSlug = await generateUniqueSlug(slug || title);

    const tour = await Tour.create({
      title,
      slug: finalSlug,
      destination,
      price: Number(price),
      durationDays: Number(durationDays),
      shortDescription,
      fullDescription,
      highlights: Array.isArray(highlights) ? highlights : [],
      itinerary: Array.isArray(itinerary) ? itinerary : [],
      images: Array.isArray(images) ? images : [],
      isFeatured: Boolean(isFeatured),
      status: status === 'active' ? 'active' : 'draft',
      whatsappNumber: whatsappNumber ? String(whatsappNumber).trim() : undefined,
    });

    res.status(201).json({ data: tour });
  } catch (error) {
    console.error('Admin create tour failed:', error);
    res.status(500).json({ message: 'Unable to create tour.' });
  }
});

// PUT /api/admin/tours/:id - updates an existing tour
router.put('/tours/:id', async (req: Request, res: Response) => {
  try {
    const tourId = String(req.params.id);
    const existing = await Tour.findById(tourId);
    if (!existing) {
      res.status(404).json({ message: 'Tour not found.' });
      return;
    }

    const {
      title,
      slug,
      destination,
      price,
      durationDays,
      shortDescription,
      fullDescription,
      highlights,
      itinerary,
      images,
      isFeatured,
      status,
      whatsappNumber,
    } = req.body;

    if (title !== undefined) existing.title = title;
    if (slug !== undefined || title !== undefined) {
      const slugSource = slug || existing.slug || existing.title;
      existing.slug = await generateUniqueSlug(slugSource, tourId);
    }
    if (destination !== undefined) existing.destination = destination;
    if (price !== undefined) existing.price = Number(price);
    if (durationDays !== undefined) existing.durationDays = Number(durationDays);
    if (shortDescription !== undefined) existing.shortDescription = shortDescription;
    if (fullDescription !== undefined) existing.fullDescription = fullDescription;
    if (Array.isArray(highlights)) existing.highlights = highlights;
    if (Array.isArray(itinerary)) existing.itinerary = itinerary;
    if (Array.isArray(images)) existing.images = images;
    if (isFeatured !== undefined) existing.isFeatured = Boolean(isFeatured);
    if (status === 'active' || status === 'draft') existing.status = status;
    if (whatsappNumber !== undefined) {
      existing.whatsappNumber = whatsappNumber ? String(whatsappNumber).trim() : undefined;
    }

    await existing.save();
    res.status(200).json({ data: existing });
  } catch (error) {
    console.error('Admin update tour failed:', error);
    res.status(500).json({ message: 'Unable to update tour.' });
  }
});

// DELETE /api/admin/tours/:id - deletes a tour
router.delete('/tours/:id', async (req: Request, res: Response) => {
  try {
    const deleted = await Tour.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: 'Tour not found.' });
      return;
    }
    res.status(200).json({ message: 'Tour deleted successfully.' });
  } catch (error) {
    console.error('Admin delete tour failed:', error);
    res.status(500).json({ message: 'Unable to delete tour.' });
  }
});

// PUT /api/admin/settings - updates agency settings
router.put('/settings', async (req: Request, res: Response) => {
  try {
    const { defaultWhatsappNumber, siteTitle, agencyEmail } = req.body;

    if (!defaultWhatsappNumber || !siteTitle || !agencyEmail) {
      res.status(400).json({
        message: 'defaultWhatsappNumber, siteTitle, and agencyEmail are required.',
      });
      return;
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        defaultWhatsappNumber,
        siteTitle,
        agencyEmail,
      });
    } else {
      settings.defaultWhatsappNumber = String(defaultWhatsappNumber).trim();
      settings.siteTitle = String(siteTitle).trim();
      settings.agencyEmail = String(agencyEmail).trim().toLowerCase();
      await settings.save();
    }

    res.status(200).json({ data: settings });
  } catch (error) {
    console.error('Admin update settings failed:', error);
    res.status(500).json({ message: 'Unable to update settings.' });
  }
});

// POST /api/admin/upload - image upload (Cloudinary or local /uploads fallback)
router.post('/upload', upload.single('image'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No image file provided.' });
      return;
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
      const url = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype,
        cloudName,
        apiKey,
        apiSecret
      );
      res.status(201).json({ url, storage: 'cloudinary' });
      return;
    }

    const ext = path.extname(req.file.originalname) || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const targetPath = path.join(UPLOADS_DIR, safeName);
    await fs.promises.writeFile(targetPath, req.file.buffer);

    const url = `${req.protocol}://${req.get('host')}/uploads/${safeName}`;
    res.status(201).json({ url, storage: 'local' });
  } catch (error) {
    console.error('Image upload failed:', error);
    res.status(500).json({ message: 'Image upload failed.' });
  }
});

export default router;
