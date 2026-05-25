# Nestro

A broker-free accommodation platform for students, interns, freshers, bachelors, and young professionals relocating to new cities. Built for trust, fast discovery, and shared living.

> **Status: MVP (Milestone 1) complete** — auth, listings, search, wishlist, inquiry, owner inbox, homepage.

## Stack

- **Next.js 16** App Router + TypeScript
- **Tailwind CSS v4**
- **MongoDB Atlas** + **Mongoose**
- **Auth.js v5 (NextAuth)** + `@auth/mongodb-adapter` — email/password + Google OAuth
- **Cloudinary** — signed image uploads (`nestro_listings` preset)
- **React Hook Form + Zod** — shared client/server validation
- **TanStack Query** (lightly, for client mutations)
- **pnpm**

## Features built (Milestone 1)

### Auth (Phase A)
- Email/password signup with bcrypt-hashed passwords
- Google OAuth sign-in (via Auth.js MongoDB adapter)
- Role-based accounts: renter / owner
- Session-aware site header, route protection middleware

### Listings + owner flow (Phase B)
- Mongoose `listings` schema with embedded images, facilities, rules
- Owner dashboard at `/owner` with view counts, status badges
- Multi-section listing form (`/owner/listings/new`, `/owner/listings/[id]/edit`)
- Direct-to-Cloudinary signed uploads with hover-to-remove image grid
- Listing detail page at `/listings/[id]` with gallery, facilities, rules, owner card
- Cross-owner protection — only the listing's owner can edit/delete
- Auto-cleanup: deleting a listing removes its Cloudinary images

### Search, wishlist, inquiry (Phase C)
- Public `/search` with URL-synced filters (city, type, budget, gender, stay duration, audience, facilities, sort, pagination)
- Mobile bottom-sheet filter drawer
- Wishlist — save/unsave any listing; `/wishlist` page; heart icon on cards
- Inquiry modal — renters send a message + contact preference; blocks self-inquiry
- Owner inquiry inbox at `/owner/inquiries` with All / New / Replied / Closed tabs and status actions
- Login-redirect for unauthenticated save/inquire

### Homepage + polish + SEO (Phase D)
- Hero with city search form
- Quick-filter chips (PGs, Temporary stays, Under ₹8k, …)
- Featured-cities grid with live counts per city
- "Latest stays" section pulling 6 newest active listings
- Trust strip + "Become a host" CTA
- Custom 404, error boundary, loading skeletons
- `sitemap.xml` (auto-generated with all active listings), `robots.txt`, OpenGraph + Twitter metadata

## Deferred to Milestone 2+

Maps integration, owner verification flow, in-app chat, roommate matching, AI accommodation assistant, reviews, admin dashboard, community "TO LET" board OCR, monetization.

---

## Setup

### 1. Install
```bash
pnpm install
```

### 2. Environment

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Required:
- `MONGODB_URI` — your MongoDB Atlas connection string (URL-form, not SRV, if your DNS resolver doesn't handle SRV)
- `AUTH_SECRET` — generate with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` — from https://console.cloud.google.com/apis/credentials (Web app, redirect URI `<your-url>/api/auth/callback/google`)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — from https://cloudinary.com/console
- `CLOUDINARY_UPLOAD_PRESET=nestro_listings` (create it in Cloudinary: Settings → Upload → Add upload preset → Signing Mode: Signed)
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` — same cloud name (exposed to the browser)
- `NEXTAUTH_URL`, `NEXT_PUBLIC_SITE_URL` — your full URL (e.g. `http://localhost:3000` in dev, `https://nestro.example` in prod)

### 3. Run
```bash
pnpm dev
```

Open http://localhost:3000.

---

## Deploy to Vercel

1. **Push to GitHub** (if not already):
   ```bash
   git init
   git add .
   git commit -m "Initial Nestro MVP"
   git remote add origin https://github.com/<you>/nestro.git
   git push -u origin main
   ```

2. **Import on Vercel**: https://vercel.com/new → import your GitHub repo.

3. **Add environment variables in Vercel** — copy everything from your `.env.local` into Project Settings → Environment Variables. Override:
   - `NEXTAUTH_URL=https://<your-domain>.vercel.app`
   - `NEXT_PUBLIC_SITE_URL=https://<your-domain>.vercel.app`

4. **Update Google OAuth** in https://console.cloud.google.com/apis/credentials:
   - Add `https://<your-domain>.vercel.app` to Authorized JavaScript origins
   - Add `https://<your-domain>.vercel.app/api/auth/callback/google` to Authorized redirect URIs

5. **Update MongoDB Atlas Network Access**: allow `0.0.0.0/0` (Vercel uses dynamic IPs).

6. **Deploy**. Then verify:
   - Visit `https://<your-domain>.vercel.app/sitemap.xml` → should list your static pages + active listings
   - Visit `https://<your-domain>.vercel.app/robots.txt` → should disallow `/api/`, `/owner/`, etc.
   - Try signing up, creating a listing, searching, saving, inquiring end-to-end.

---

## Test scripts

```bash
node scripts/test-phase-b-deep.mjs    # listings CRUD + permissions + RSC pages (47 checks)
node scripts/test-phase-c.mjs          # search + wishlist + inquiry (57 checks)
node scripts/test-enhancements.mjs     # filter single-select + form steppers (15 checks)
```

Each script needs the dev server running on http://localhost:3000.

---

## Project layout

```
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── auth/register/route.ts
│   │   ├── listings/route.ts                (GET search, POST create)
│   │   ├── listings/[id]/route.ts           (GET, PATCH, DELETE)
│   │   ├── owner/listings/route.ts          (GET owner's listings)
│   │   ├── owner/inquiries/route.ts         (GET inbox)
│   │   ├── inquiries/route.ts               (POST send)
│   │   ├── inquiries/[id]/route.ts          (PATCH status)
│   │   ├── wishlist/route.ts                (GET + POST toggle)
│   │   └── uploads/sign/route.ts            (POST signed upload)
│   ├── (pages)
│   │   ├── page.tsx                         # homepage
│   │   ├── search/page.tsx
│   │   ├── listings/[id]/page.tsx
│   │   ├── wishlist/page.tsx
│   │   ├── owner/page.tsx
│   │   ├── owner/listings/new/page.tsx
│   │   ├── owner/listings/[id]/edit/page.tsx
│   │   ├── owner/inquiries/page.tsx
│   │   ├── account/page.tsx
│   │   ├── login, signup, forgot-password
│   │   ├── loading.tsx, error.tsx, not-found.tsx
│   │   ├── sitemap.ts, robots.ts
│   │   └── layout.tsx, globals.css
│   └── ...
├── auth.ts                                   # Auth.js full config
├── auth.config.ts                            # Edge-safe (used by middleware)
├── middleware.ts                             # Route protection
├── components/
│   ├── ui/                                   # button, input, label, card, modal, textarea, chip-toggle
│   ├── listings/                             # ListingCard, FilterPanel, SaveButton, InquiryButton, SortDropdown
│   ├── owner/                                # listing-form, image-uploader, delete-listing-button, inquiry-status-actions
│   ├── auth/                                 # login-form, signup-form
│   ├── site-header.tsx
│   └── providers.tsx                         # SessionProvider + QueryClient
├── lib/
│   ├── mongodb.ts, mongoose.ts               # connection helpers
│   ├── cloudinary.ts                         # server config + sign + delete
│   ├── auth-helpers.ts                       # requireUser / requireOwner
│   ├── utils.ts                              # cn(), formatINR()
│   ├── listing-enums.ts                      # client-safe enum constants
│   ├── listing-labels.ts                     # human-readable labels
│   ├── listings/search.ts                    # shared search query builder
│   └── validators/                           # zod schemas
├── models/
│   ├── User.ts, Listing.ts, Inquiry.ts, Wishlist.ts
└── types/
    └── next-auth.d.ts                        # session/user type extensions
```
