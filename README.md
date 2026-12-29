# Parmar Building Material — Website & Management System

This is an initial integrated MVP based on the project supplied by the owner.

## Stack
- Frontend: React, Vite, React Router
- Backend: Node.js, Express
- Database: MongoDB Atlas via Mongoose

## Setup
1. Install Node.js LTS and pnpm.
2. In the project root run `pnpm install`.
3. Copy `server/.env.example` to `server/.env` and set your real MongoDB Atlas URI. Do not share this file.
4. Run `pnpm dev` from the root.
5. Open http://localhost:5173 and http://localhost:5173/admin.

## Included in this MVP
- Public Home, About, Products, Product details, Gallery and Contact pages.
- Public product catalogue reads active products from the database.
- Admin product CRUD page retained from the supplied project.
- Dashboard summary cards.
- Add/list/search/delete records for customers, orders, dispatch, payments, customer ledger and enquiries.
- Public contact form saves enquiries to MongoDB.

## Important limitations before live business use
- Authentication, password reset, role-based authorization and audit logs are not yet implemented. The admin routes are not protected. Do not expose this app publicly or use it for sensitive live records until security is added and tested.
- Order line items, stock deduction, payment-to-order allocation, customer balance calculations, automated reports, WhatsApp/SMS, image uploads and backups are future modules. The current order and ledger forms store basic records only; they do not calculate balances or deduct stock.
- Contact phone/email are intentionally not invented. Add confirmed business details before publishing.
- The `apps/api` and `packages` folders are legacy scaffold files from the supplied archive and are not used by the active `client` + `server` workspace.

## Scripts
- `pnpm dev` — starts client and server
- `pnpm build` — builds the frontend
- `pnpm --filter client lint` — runs frontend lint
