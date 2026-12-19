# Fix & Treat

A lightweight, minimalist IT help desk dashboard built with a two-surface architecture: a zero-login **Requester Portal** with scannable QR Ticket Passes, and a locked **Fixer Admin Desk** complete with a 5-star rating & **Treat Jar** workflow.

## Features

- **Two-Surface Separation**
  - **Requester Portal (`/`):** Zero-login ticket submission isolated automatically via a browser `device_id`, with a 3-ticket active spam guard and honeypot field.
  - **QR Ticket Pass (`/t/:id?k=:token`):** Every ticket generates a client-side SVG QR code (no external APIs) so requesters can scan from their phone to track live status or complete the Rate & Treat handoff.
  - **Admin Desk (`/admin`):** Protected by Supabase email/password authentication with full ticket status controls, a **Treat Jar** ledger, and category **Insights**.
- **Animated Status System:** Radar-ping beacon (`Open`), flowing shimmer bar (`In Progress`), SVG stroke-draw checkmark (`Solved`), and amber badge (`Treated`).
- **The Treat Loop:** Solved tickets unlock a 5-star rating and treat picker (Chai, Samosa, Coffee, Pizza, etc.). Choosing to skip the treat triggers a 3.5-second sad animation card before closing the ticket cleanly.
- **Audit Trail:** Append-only `ticket_logs` table recording every lifecycle event (`created`, `in_progress`, `solved`, `treated`, `treat_skipped`, `redeemed`).
- **Dark-First UI:** Defaults to deep charcoal (`#0E1014`) with a one-click Light Mode (`#F7FAFE`) toggle.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, Lucide React
- **QR Generation:** `qrcode.react` (100% client-side SVG)
- **Database & Auth:** Supabase (PostgreSQL + Row Level Security)
- **Hosting:** Vercel (with SPA rewrites via `vercel.json`)

## Project Structure

```text
fix-and-treat/
├── vercel.json                  # SPA route rewrites for /admin and /t/:id
├── vite.config.js
├── .env                         # Local Supabase keys (gitignored)
└── src/
    ├── index.css                # Tailwind v4 + custom status/modal animations
    ├── App.jsx                  # Zero-dependency router & theme toggle
    ├── lib/
    │   ├── supabase.js          # Supabase client
    │   └── device.js            # device_id, ID/token generators, TREATS & CATEGORIES
    ├── components/
    │   ├── StatusPill.jsx       # Animated status badges
    │   ├── TicketQRModal.jsx    # Client-side scannable QR Ticket Pass
    │   └── RateTreatModal.jsx   # 5-star picker + Treat celebration + Sad Skip Card
    └── pages/
        ├── RequesterPortal.jsx  # Public "/" and "/t/:id" views
        └── AdminDesk.jsx        # Authenticated "/admin" Desk, Treat Jar & Insights
```

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**
   Create a `.env` file in the project root:

   ```env
   VITE_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

3. **Set up Supabase**
   - Run the schema and RLS policies for `tickets` and `ticket_logs` in the Supabase **SQL Editor**.
   - Create your admin account under **Authentication → Users → Add User** (with **Auto Confirm User** enabled) and disable public signups under **Authentication → Providers → Email**.

4. **Start the dev server**
   ```bash
   npm run dev
   ```

## Easy Customization

- **Edit Treats or Categories:** Update the `TREATS` or `CATEGORIES` arrays in `src/lib/device.js`.
- **Change Spam Limit:** Adjust the `activeCount >= 3` check inside `src/pages/RequesterPortal.jsx`.
- **Tweak Animations:** All keyframes (`radarPing`, `shimmerFlow`, `drawCheck`, `stampPop`, `rainDrop`, `droop`) live in `src/index.css`.

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the repo in [Vercel](https://vercel.com).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
4. Deploy. `vercel.json` automatically handles direct visits to `/admin` and `/t/:id` QR links.
