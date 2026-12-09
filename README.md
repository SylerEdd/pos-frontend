# FlowServe POS — Frontend

Restaurant point-of-sale frontend: tables, orders, menu management,
reports and user settings. Built for staff on the floor — large touch
targets, one primary action per screen, and a calm, warm design system.

## Stack

- React 19 + TypeScript + Vite 8
- Tailwind CSS 4 — design tokens live in `src/index.css` (`@theme`, OKLCH)
- React Router 7, axios, lucide-react (icons only)

## Design system — Earthy Minimal

One deliberate palette, defined in OKLCH in `src/index.css`:

| Token | Value | Use |
| --- | --- | --- |
| cream `#F8F6EE` | page background | |
| forest `#2E3A2F` | primary buttons, active nav | |
| sage `#6B7F5B` | free / success | |
| sand `#D9C9B2` | tiles, soft surfaces | |
| terracotta `#C96F4F` | action accent, occupied | |
| ink | text | |

Rules the code follows: concentric radius (card 20px, inner 12px),
alpha borders (`border-black/10`) instead of solid hex, labels above
inputs, errors that explain the fix, empty states that teach the next
step, 44px+ touch targets, `dvh` on mobile, press squash
(`active:scale-[0.98]`). No purple gradients, no glowing stat cards.

Shared primitives live in `src/components/ui.tsx` (`Button`, `Card`,
`Field`, `Chip`, `EmptyState`, `Stat`). Use them instead of inventing
new button / input styles.

## Run

```bash
npm ci
npm run dev      # Vite, /api proxied to http://localhost:3000
npm run build    # tsc + vite build
npm run lint
```

Production API is `VITE_API_URL` (see `.env.production`).
The backend is the Spring Boot service in `SylerEdd/posSystem`
(`com.eddie.pos`); this repo only calls its REST API — it does not
redefine menu items, prices or endpoints.

## Screens

- `/login` — sign in + quick login for saved staff
- `/dashboard` — table floor plan + open-order panel
- `/orders` — menu (search / section filter) + current order + payment
- `/manage` — menu items and tables (manager only)
- `/reports` — closed orders, revenue, receipts (manager only)
- `/settings` — users and roles (manager only)

Press `⌘K` / `Ctrl+K` anywhere to search menu items, tables and pages.
