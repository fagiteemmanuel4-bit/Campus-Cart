# Campus-Cart

Campus-Cart is a student marketplace built with React, TypeScript, Vite, Vercel Functions, Neon Postgres, and Neon Managed Auth.

## Stack
- React + TypeScript + Vite frontend
- Vercel serverless API routes
- Neon Postgres for marketplace accounts, listings, orders, messages, reports, and campus ads
- Neon Managed Better Auth for password sign-up/sign-in, email OTP verification, and browser sessions
- Server-side API authorization with EdDSA JWT verification against Neon Auth JWKS

## Required environment variables
Set these in Vercel for each environment/branch:
- `DATABASE_URL`: Neon connection string for the Campus-Cart database.
- `VITE_NEON_AUTH_URL`: public Neon Auth URL used by the browser SDK.
- `NEON_AUTH_BASE_URL`: server-side Neon Auth issuer URL.
- `NEON_AUTH_JWKS_URL`: server-side JWKS endpoint used to verify session tokens.

Never expose database credentials or server configuration with a `VITE_` prefix. Only the Auth URL is public.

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
The initial marketplace schema is tracked at `db/migrations/001_initial_schema.sql`. Neon Managed Auth maintains its own identity and session data in the `neon_auth` schema. The API maps verified Neon Auth identities to the marketplace's local user records.

## API routes
- `GET /api/health`: checks API, database, and Neon Auth configuration.
- `GET /api/auth`: returns the signed-in marketplace profile; requires a Neon Auth bearer token.
- `GET /api/listings`: returns active marketplace listings.
- `POST /api/listings`: creates a listing for a verified signed-in user.
- `GET /api/messages?listing_id=...`: reads a conversation for a participant.
- `POST /api/messages`: sends a buyer message or seller reply.

Authentication requests (sign-up, sign-in, email OTP verification, and sign-out) are handled directly by the Neon Auth SDK; the Vercel API never receives user passwords or OTP values.

## Rollout notes
Preview deployment is isolated on the `campus-cart-live` branch. Production `main` and the existing public domain are not changed by this branch. Payment processing, email reset delivery, moderation workflows, and a full seller order-management interface still require integration before treating this as a complete production marketplace. Configure a dedicated SMTP provider and register the production origin with Neon before public launch.
