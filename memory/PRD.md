# Go Farm Work — Product Requirement Document (PRD)

## Original Problem Statement
Build **Go Farm Work** — a production-grade, publicly deployable agri-work marketplace platform for Karnataka, India. Premium responsive web app connecting **Farm Owners** (hirers) with **Farm Partners** (workers) for agricultural jobs, labor, machinery work, field services, and seasonal contracts. Multilingual (English, Kannada, Hindi), location-aware (Karnataka districts/taluks/villages), integrations for Razorpay payments and Google Maps.

## Stack (adapted to Emergent environment)
- **Frontend:** React 19 + Tailwind CSS + shadcn/ui + Framer Motion + Recharts
- **Backend:** FastAPI + Motor (async MongoDB)
- **DB:** MongoDB (`test_database`)
- **Auth:** Emergent Google Auth (session-cookie) + Email/Password JWT (bcrypt)
- **i18n:** Custom JSON-based provider (`/src/locales/{en,kn,hi}.json`)
- **Payments/Maps:** Mock UI (keys placeholders in backend/.env: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `GOOGLE_MAPS_API_KEY`)

## User Personas
1. **Farm Owner** — posts work, reviews proposals, hires, funds milestones
2. **Farm Partner** — browses jobs, submits proposals, completes work, gets paid
3. **Admin** — moderation, verification, disputes, analytics

## What's Been Implemented (v1 — Feb 2026)
### Backend (`/app/backend/server.py`, `auth.py`, `seed.py`)
- Auth: `/api/auth/{signup,login,me,logout,google/session,role,onboarding}`
- Profile: `/api/profile/{me,me patch,:id}`
- Locations: districts, taluks, villages (Karnataka seeded)
- Reference data: categories, crops, skills
- Jobs: CRUD, `/jobs/mine`, `/jobs/recommended`, `/jobs/nearby`, save toggle
- Proposals: submit, list, accept, reject, withdraw → creates contract on accept
- Contracts: list, detail with milestones
- Milestones: add, fund (mock Razorpay), approve, release
- Payments: create-order (mock), history
- Messages: threads + messages
- Reviews: create + list
- Notifications: list, mark read
- Support tickets, maps autocomplete + nearby (mock)
- Admin: overview, users, jobs, payments, analytics

### Frontend
- Landing page (hero, how-it-works, role split, categories, testimonials, FAQ, CTA)
- Combined Auth (login/signup tabs + Google OAuth + language switcher)
- Auth callback (processes Emergent `session_id` hash)
- Onboarding (role pick → location → role-specific details)
- Dashboards (Farm Owner, Farm Partner) with KPIs, charts (Recharts), job lists
- Post Work wizard (4-step: category → details → location → payment)
- My Jobs (owner), Job Detail (owner + partner views with proposals)
- Find Work (list + mock map views, filters)
- Partner Proposals, Contracts + Milestones (mock Razorpay), Messages
- Payments history, Profile, Settings (role switch, language), Notifications, Saved
- Admin dashboard (KPIs, category bar, district pie, users/jobs/payments tabs)
- Multilingual (EN/KN/HI) with Noto Sans Kannada/Devanagari fonts
- Design system: deep agri-green primary, sage, warm neutrals, muted gold accent
- Responsive with sidebar + mobile sheet nav

### Seed Data
- 10 Karnataka districts with taluks and villages
- 29 job categories, 28 crops, 19 skills
- Seeded admin account: `admin@gofarmwork.in` / `Admin@123`

## Where to add real integration keys
- **Razorpay:** `backend/.env` → `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` + frontend publishable key in `frontend/.env` as `REACT_APP_RAZORPAY_KEY_ID`
- **Google Maps:** add `REACT_APP_GOOGLE_MAPS_KEY` in `frontend/.env` and replace `MockMap` in `FindWork.jsx` with `@react-google-maps/api`
- **SMS (future):** add Twilio/MSG91 creds in `backend/.env`

## Prioritized Backlog
### P0 (post-v1 polish)
- Replace mock map with real Google Maps when key is provided
- Real Razorpay order creation + webhook verification on milestone fund
- Mobile OTP (when SMS provider credentials provided)
- Full admin verifications + disputes workflow UI

### P1
- In-app push/email notifications
- Voice-note upload for rural users
- PWA install + offline job cache
- Geo-tagged check-ins for on-site work

### P2
- WhatsApp notifications, agri advisory content, equipment rental submodule
- Analytics for Farm Partners (earnings forecast)

## Next Action Items
- Validate end-to-end flow with testing_agent_v3
- Plug in real Razorpay + Google Maps keys
- Seed 50–100 demo jobs per district for richer map/list experience
