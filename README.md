# Campus-Cart

Campus-Cart is a student marketplace built with React, TypeScript, Vite, Vercel Functions, and Neon Postgres.

## Stack
- React + TypeScript + Vite frontend
- Vercel serverless API routes
- Neon Postgres for accounts, listings, orders, messages, reports, and campus ads
- bcrypt password hashing and signed JWT session cookies

## Required environment variables
Set these in Vercel for the intended deployment environment:
- `DATABASE_URL`: Neon connection string for the Campus-Cart database.
- `JWT_SECRET`: random secret with at least 32 characters. Keep it server-side and never expose it with a `VITE_` prefix.

## Local development
```sh
npm install
npm run dev
```

## Verification
```sh
npm test
npm run build
```

## Database
The initial schema is tracked at `db/migrations/001_initial_schema.sql`. The live Neon project was provisioned separately and its database was initialized from this schema.

## API routes
- `GET /api/health`: checks API and database availability.
- `GET /api/auth`: reads the current session.
- `POST /api/auth`: register, login, or logout.
- `GET /api/listings`: returns active marketplace listings.
- `POST /api/listings`: creates a listing for the signed-in user.
- `GET /api/messages?listing_id=...`: reads a conversation for a participant.
- `POST /api/messages`: sends a buyer message or seller reply.

## Rollout notes
Preview deployment is isolated on the `campus-cart-live` branch. Production `main` is not changed by this branch. Payment processing, email verification/password reset delivery, moderation workflows, and a full seller order-management interface still require integration before treating this as a complete production marketplace.
