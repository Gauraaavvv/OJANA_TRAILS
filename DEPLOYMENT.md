# Ojana Trails — Production Deployment Guide

## 1. Deploy Backend (`server/`) on Render or Railway

1. Create a new **Web Service** pointing to this repository with **Root Directory** set to `server`.
2. Configure build and start commands:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start` (`node dist/index.js`)
   - **Health Check Path**: `/api/health`
3. Set the following **Environment Variables** in Render/Railway:
   - `NODE_ENV=production`
   - `MONGO_URI=<your-mongodb-atlas-connection-string>`
   - `JWT_SECRET=<long-random-hex-secret>` (generate with `openssl rand -hex 32`)
   - `CLIENT_URL=<your-deployed-frontend-url>` (e.g., `https://ojanatrails.com` — no trailing slash)
   - `CLOUDINARY_CLOUD_NAME=<your-cloud-name>`
   - `CLOUDINARY_API_KEY=<your-api-key>`
   - `CLOUDINARY_API_SECRET=<your-api-secret>`
4. *(Optional)* To seed initial tours on a fresh database, run `npm run seed` once via the Render Shell or locally against your production `MONGO_URI`.

---

## 2. Deploy Frontend (`client/`) on Vercel or Netlify

1. Import the repository into **Vercel** (or **Netlify**) with **Root Directory** set to `client`.
2. Build settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Set the **Environment Variable**:
   - `VITE_API_URL=<your-deployed-backend-url>/api` (e.g., `https://ojana-trails-api.onrender.com/api`)
4. SPA routing is pre-configured:
   - **Vercel**: `client/vercel.json` rewrites all routes to `/index.html`.
   - **Netlify**: `client/public/_redirects` rewrites `/*` to `/index.html`.
5. Update `client/public/robots.txt` with your live backend sitemap URL (`https://<your-backend-domain>/sitemap.xml`).

---

## 3. Configure Cloudinary for Persistent Image Uploads

Render and Railway use ephemeral filesystems—files saved to `server/uploads/` are wiped on every restart or redeploy.

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. Copy **Cloud Name**, **API Key**, and **API Secret** from your Cloudinary Dashboard.
3. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to your backend environment variables.
4. `POST /api/admin/upload` automatically detects these variables and uploads images directly to the `ojana-trails` folder in Cloudinary.

---

## 4. Security & Admin Handover Checklist

Before handing the site over to the client:

1. **Change the default admin password**:
   - Default dev credentials (`admin@ojanatrails.com` / `OjanaAdmin@2026`) should **never** be used in production.
   - Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your production environment (or `.env`) and run:
     ```bash
     cd server && npm run seed:admin
     ```
   - Or remove the default `admin@ojanatrails.com` user from MongoDB after creating your production admin account.
2. **Verify `NODE_ENV=production`**:
   - Ensures CORS strictly allows only `CLIENT_URL` (blocking `localhost` origins).
3. **Verify `/api/auth/login` rate limiting**:
   - Limited to 10 requests per 15 minutes per IP.
4. **Verify default WhatsApp number**:
   - Log into `/admin/settings` and confirm `defaultWhatsappNumber`, `siteTitle`, and `agencyEmail` are set to the client's live details.
