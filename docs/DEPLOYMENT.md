# GovJobBuddy Production Deployment Guide (Render + Cloudflare Pages)

This document provides the deployment guide for **GovJobBuddy** using:
- **Cloudflare Pages** for the React frontend (Static SPA)
- **Render** for the Node.js/Express backend (Web Service)
- **Supabase** for PostgreSQL database

---

## 1. Production Architecture Overview

```
                        [ Candidates / Browsers ]
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
[ Cloudflare Pages ]                                  [ Render Web Service ]
  React SPA Frontend                                    Node.js / Express Backend
  (Static CDN & Edge)                                   (Port: process.env.PORT)
           │                                                 │
           │ API Requests (/api/*)                           │
           └─────────────────────────────────────────────────┤
                                                             ▼
                                                    [ Prisma ORM v5.22 ]
                                                             │
                                                             ▼
                                                  [ Supabase PostgreSQL 17.6 ]
                                                  aws-0-ap-south-1.pooler.supabase.com:5432
```

---

## 2. Cloudflare Pages Deployment (React Frontend)

### Setup Steps
1. Log into your **Cloudflare Dashboard** → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Select your repository: `GovJobBuddy`.
3. Configure the build settings:
   - **Framework preset**: `Vite` (or `None`)
   - **Root directory**: `frontend`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node.js Version**: (Under **Environment variables**, set `NODE_VERSION` = `20.18.0`)

### Environment Variables (Cloudflare Pages)
Under **Settings** → **Environment variables**:

| Variable | Description | Example Value |
| :--- | :--- | :--- |
| `VITE_API_URL` | Render backend URL | `https://govjobbuddy-backend.onrender.com` |

*(Note: The frontend code automatically normalizes the URL to append `/api` if omitted).*

---

## 3. Render Deployment (Node.js/Express Backend)

### Setup Steps
1. Log into your **Render Dashboard** → **New +** → **Web Service**.
2. Connect your Git repository: `GovJobBuddy`.
3. Configure service settings:
   - **Name**: `govjobbuddy-backend`
   - **Region**: Singapore or Mumbai (closest to Supabase `ap-south-1`)
   - **Branch**: `main`
   - **Root Directory**: `server` (or leave blank if building from root)
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npx prisma generate`
   - **Start Command**: `node index.js` (or `npm start`)
   - **Instance Type**: `Free` or `Starter`

### Environment Variables (Render)
Under **Environment** tab in Render:

| Variable | Description | Example / Note |
| :--- | :--- | :--- |
| `NODE_ENV` | Runtime environment | `production` |
| `DATABASE_URL` | Supabase Pooler connection string | `postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require` |
| `DIRECT_URL` | Supabase Direct/Pooler connection string | `postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require` |
| `JWT_SECRET` | 32+ byte random signing secret | Secure random string |
| `FRONTEND_URL` | Allowed CORS origin (Cloudflare domain) | `https://govjobbuddy.pages.dev` |

*(Render automatically injects and binds `PORT`).*

---

## 4. Local Testing & Verification Commands

```bash
# Build frontend independently
npm run build:frontend

# Build backend and generate Prisma client
npm run build:server

# Run backend locally
npm start

# Run end-to-end tests
npm run test:serving
npm run test:comparison
```
