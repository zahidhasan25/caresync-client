# CareSync — Client

**CareSync** is a next-generation telehealth and specialist care booking
platform for Bangladesh (Assignment-10). Patients find verified medical
specialists, inspect real consultation slots, get AI-guided health triage and
book in-person or online video consultations with instant payment
verification. Doctors (operators) manage schedules, patient queues and
earnings, while admins verify doctors and monitor platform analytics.

- **Live site:** https://caresync-client-phi.vercel.app
- **Server repository:** https://github.com/zahidhasan25/caresync-server
- **Server API:** https://caresync-server-4mdt.vercel.app

## Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@caresync.com` | `Admin@1234` |
| Doctor / Operator | `doctor@caresync.com` | `Doctor@123` |
| Patient | `patient@caresync.com` | `Patient@123` |

## Key Features

- **Home:** animated hero with specialist/city search, featured specialists
  from MongoDB, browse-by-department cards, 4-step How It Works, trust
  metrics and patient testimonial slider
- **Find Specialists:** compound search/filter (department, location, min/max
  fee), sorting and server-side pagination; verified badges, ratings, BDT fees
- **Doctor details & booking:** profile, chamber days, live slots by date,
  symptom notes, double-booking-safe booking flow
- **Authentication:** email/password with role selection (Patient / Doctor),
  password validation (min 6 chars, upper + lowercase), Continue with Google,
  JWT session (httpOnly cookie + Bearer-token fallback for browsers that
  block cross-site/third-party cookies) that persists on private-route reload
- **AI Health Assistant:** chat triage that recommends a department and
  suggests bookable specialists, with a safety disclaimer
- **Payments:** Stripe Checkout test-mode / SSLCommerz sandbox checkout (clearly-labelled demo checkout
  until sandbox keys are configured), success/fail/cancel pages, payment
  history and downloadable PDF consultation invoices
- **Patient dashboard:** appointments with status badges, cancel pending,
  pay-to-confirm, payment history, saved specialists (wishlist)
- **Doctor dashboard:** slot create/edit/delete with overlap prevention
  (identity auto-injected from session), patient queue with status flow
  Pending → Confirmed → In-Progress → Completed, digital prescriptions,
  MongoDB aggregation analytics and earnings charts
- **Admin dashboard:** doctor verification (approve/reject/verify badge),
  user suspend/reactivate and role management, global revenue analytics,
  transaction audit, support tickets
- **Extras:** dark/light theme toggle with persistence, profile settings with
  ImgBB avatar upload (image URL fallback), toast notifications everywhere
  (no browser alerts), realistic medical content (no lorem ipsum), custom 404

## Tech Stack

- Next.js (App Router, JavaScript) + React
- Tailwind CSS v4 + DaisyUI (custom CareSync light/dark themes)
- Lucide React icons, Motion animations, React Hot Toast
- jsPDF for downloadable consultation invoices
- Express.js + MongoDB Atlas backend (separate repository), JWT auth,
  SSLCommerz sandbox payments, Gemini AI Health Assistant

## Local Setup

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL to the server URL
npm run dev                  # http://localhost:3000
```

The CareSync server must be running (default `http://localhost:5000`). It
works in in-memory demo mode without MongoDB, so the full flow — register,
book, demo-pay, dashboards — can be tested locally before Atlas, SSLCommerz
and Gemini keys are configured.

### Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | CareSync server base URL (no trailing slash) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Optional ImgBB key for profile image upload |

## Deployment

Deployed on Vercel. Set `NEXT_PUBLIC_API_URL` to the live server URL in the
Vercel project settings and redeploy. The server's `CLIENT_URL` must point
back to this client's live domain for CORS, Google login and payment
callbacks to work.
