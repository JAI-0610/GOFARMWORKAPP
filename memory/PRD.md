# Go Farm Work — Product Requirement Document (PRD)

## Original Problem Statement
Build **Go Farm Work** — production-grade agri-work marketplace for Karnataka, India. Farm Owners (hirers) ↔ Farm Partners (workers). Multilingual EN/KN/HI. Razorpay + Google Maps integrations. Premium UX, rural-friendly.

## Stack
- **Frontend:** React 19 + Tailwind + shadcn/ui + Framer Motion + Recharts
- **Backend:** FastAPI + Motor (MongoDB)
- **Auth:** Emergent Google Auth + Email/Password JWT (bcrypt)
- **i18n:** JSON provider (EN/KN/HI)
- **Payments/Maps:** Mock UI — keys in `backend/.env` and `frontend/.env`

## User Personas
- Farm Owner — posts work, reviews proposals, hires, funds milestones
- Farm Partner — browses jobs, submits proposals, builds Hire-Me profile, completes work
- Admin — moderation, verification, analytics

---

## v1 — Initial MVP (Feb 2026)
- Combined auth (Google + Email/Password), 3-step onboarding
- Karnataka geography seeded (10 districts, taluks, villages)
- Job CRUD, list/map find, proposals, contracts, milestones (mock Razorpay), messages, notifications
- Owner / Partner / Admin dashboards with Recharts
- Multilingual EN/KN/HI
- Premium landing page (deep-green design system)

## v1.5 — Landing redesign (Apr 2026)
- Reworked landing per video reference: orange Find Work CTA, partner badges, stats cards, 6 farming categories, 4-step process, 3-tier pricing (Basic ₹0 / Pro ₹499 / Business ₹1,499), founder testimonial (Sheshadri V Naidu), dark-green footer
- Logo: removed "Karnataka" subtext — clean "Go Farm Work" wordmark

## v2 — Marketplace depth (May 2026) ← current
### New backend (`/app/backend/v2_routes.py`)
- `POST /api/proposals/calculate-fee` — 5% platform fee calculator (returns bid, fee, net)
- Proposal fee snapshots (`fee_amount_snapshot`, `worker_net_amount_snapshot`) stored on submit
- `POST /api/proposals/{id}/counter` + `accept-counter` — negotiation engine
- `POST /api/jobs/{id}/pay-booking-fee` — **₹400 cash-mode booking fee** (mock Razorpay), creates platform ledger entry
- `accept_proposal` enforces 402 if cash mode and booking fee unpaid
- `workers_filled` tracking with auto-status (`partially_filled` → `in_progress` when fully filled)
- Worker service profiles (Talent / "Hire Me"): `GET /api/workers`, `GET /api/workers/{id}`, `POST /api/workers/profile`, `/save`, `/invite`
- Wallet ledger: `GET /api/wallet`, `/wallet/ledger`, `POST /api/wallet/withdraw`
- Truthful chatbot FAQ: `GET /api/chatbot/faq`, `POST /api/chatbot/message` (keyword-router, NOT generative AI)

### New frontend
- `/talent` — Talent Marketplace browse page with filters (specialty, district, availability)
- `/talent/:id` — Worker public profile with badges, reviews, fare range, Invite-to-Job & Message buttons
- `/partner/hire-me` — Worker self-listing editor (skills, fare, radius, equipment, languages, visibility)
- Global **ChatbotWidget** floating bubble (bottom-right) — truthful FAQ-based helper
- **JobDetail** updated:
  - Live 5% fee preview in proposal dialog with net pay
  - Cash-mode badge + ₹400 booking fee modal on accept
  - Owner pays via mock Razorpay → hire confirmed
- **PostJob** wizard: payment_mode toggle (online vs cash) with clear disclosure of fees
- **Navigation:** "Find Talent" added to Farm Owner nav, "Hire Me" added to Farm Partner nav
- Translation keys added for all new nav items (EN/KN/HI)

### Truthful product behaviour (per spec)
- Chatbot reply UI explicitly says "Powered by our FAQ knowledge base · not a generative AI"
- WhatsApp integration is described in FAQ as **roadmap — not live**
- Live location/SMS OTP are described accurately, not falsely claimed
- Booking fee disclosure clearly separates the ₹400 platform fee from the offline cash salary

### MOCKED integrations (need real keys to activate)
- **Razorpay** — order_id/payment_id are mock; replace handler in `JobDetail.jsx` / `Contracts.jsx` with Razorpay Checkout. Set `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` in `backend/.env`.
- **Google Maps** — `FindWork.jsx` uses a CSS pin-grid mock. Set `REACT_APP_GOOGLE_MAPS_KEY` in `frontend/.env` and replace `MockMap` with `@react-google-maps/api`.
- **WhatsApp Business API** — not implemented (called out truthfully in chatbot FAQ).
- **SMS OTP** — not implemented (email/password + Google cover both signup paths).

---

## Prioritized Backlog

### P0 — Truthful production hardening
- Step-up auth on `/wallet/withdraw` (require re-entered password or fresh OTP)
- Idempotency keys on `/payments/create-order` and `/pay-booking-fee`
- Job status timeline + audit log
- Geography import script (full Karnataka, not just 10 districts)
- Real Razorpay Checkout + webhook verification
- Real Google Maps + autocomplete + field-pin in PostJob
- Mobile SMS OTP via MSG91/Twilio

### P1
- WhatsApp Business API: template-driven post & apply flows
- Live field location sessions (foreground-only) with start/stop UI
- Voice-note attachments in proposals + chat
- Counter-offer UI on JobDetail
- Wallet ledger detail screen (replaces simple history)
- Multi-worker shortlist + side-by-side comparison
- Admin: geography quality dashboard, dispute panel, WhatsApp event monitor

### P2
- One-tap rehire / favourite crew pools
- Smart pricing benchmarks per district/category (real data)
- District demand heatmaps
- Service packages for workers
- Push notifications + PWA install

---

## Next Action Items
- Replace mocked integrations as keys arrive
- Seed 50–100 demo jobs/workers per district for richer Talent + map discovery
- User testing in 2–3 Karnataka villages for low-bandwidth UX
- Run testing_agent_v3 to validate v2 endpoints end-to-end
