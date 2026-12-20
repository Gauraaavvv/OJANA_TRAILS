import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db';
import { Settings } from './models/Settings';
import { Tour } from './models/Tour';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 8000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const IS_PROD = process.env.NODE_ENV === 'production';

// Trust reverse proxy headers (Render / Railway / Vercel)
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const allowedOrigins = IS_PROD
  ? [CLIENT_URL]
  : Array.from(
      new Set([
        CLIENT_URL,
        'http://localhost:5173',
        'http://localhost:5174',
        'http://localhost:5175',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
      ])
    );

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  },
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.get('/sitemap.xml', async (_req: Request, res: Response) => {
  try {
    const baseUrl = CLIENT_URL.replace(/\/+$/, '');
    const activeTours = await Tour.find({ status: 'active' })
      .select('slug updatedAt')
      .sort({ updatedAt: -1 })
      .lean();

    const urls = [
      `  <url>\n    <loc>${baseUrl}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
      ...activeTours.map((tour) => {
        const lastmod = tour.updatedAt
          ? new Date(tour.updatedAt).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0];
        return `  <url>\n    <loc>${baseUrl}/tours/${encodeURIComponent(
          tour.slug
        )}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
      }),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
      '\n'
    )}\n</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.status(200).send(xml);
  } catch (error) {
    console.error('Failed to generate sitemap:', error);
    res.status(500).send('Unable to generate sitemap');
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    status: 'ok',
    service: 'ojana-trails-api',
    database: dbState,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/tours', async (_req: Request, res: Response) => {
  try {
    const tours = await Tour.find({ status: 'active' })
      .sort({ isFeatured: -1, createdAt: -1 })
      .lean();

    res.status(200).json({
      count: tours.length,
      data: tours,
    });
  } catch (error) {
    console.error('Failed to fetch tours:', error);
    res.status(500).json({
      message: 'Unable to retrieve active journeys.',
    });
  }
});

app.get('/api/tours/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    const tour = await Tour.findOne({ slug, status: 'active' }).lean();

    if (!tour) {
      res.status(404).json({
        message: 'Trail not found.',
      });
      return;
    }

    res.status(200).json({
      data: tour,
    });
  } catch (error) {
    console.error('Failed to fetch tour by slug:', error);
    res.status(500).json({
      message: 'Unable to retrieve trail details.',
    });
  }
});

app.get('/api/settings/public', async (_req: Request, res: Response) => {
  try {
    const settings = await Settings.findOne().lean();

    res.status(200).json({
      data: {
        defaultWhatsappNumber: settings?.defaultWhatsappNumber || '+919800000000',
        siteTitle: settings?.siteTitle || 'Ojana Trails',
        agencyEmail: settings?.agencyEmail || 'concierge@ojanatrails.com',
      },
    });
  } catch (error) {
    console.error('Failed to fetch public settings:', error);
    res.status(500).json({
      message: 'Unable to retrieve agency settings.',
    });
  }
});

async function startServer(): Promise<void> {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`Ojana Trails API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
}

startServer();
