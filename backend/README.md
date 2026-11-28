# LaptopGuard Backend API

This folder contains the Node.js + Express backend API for the LaptopGuard project. Supabase remains the hosted authentication and PostgreSQL database provider.

## Features

- Public laptop, brand and category endpoints.
- Authenticated customer profile endpoints.
- Authenticated cart and order-history endpoints.
- Order placement through the existing `place_order` PostgreSQL function.
- Authenticated contact-message endpoint.
- Supabase Row Level Security is preserved: each request uses the signed-in user's access token.

## Requirements

- Node.js 20 or newer.
- The existing LaptopGuard Supabase project.
- A Supabase project URL and **publishable** key.

## Run locally

1. Open a terminal in this folder.
2. Install dependencies: `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Supabase URL and publishable key to `.env`.
5. Set `FRONTEND_ORIGIN` to the exact origin serving the frontend.
6. Start the API: `npm start`.
7. Open `http://localhost:3000/api/health`.

## API routes

| Method | Route | Access |
|---|---|---|
| GET | `/api/health` | Public |
| GET | `/api/products` | Public |
| GET | `/api/brands` | Public |
| GET | `/api/categories` | Public |
| GET | `/api/me` | Signed in |
| PUT | `/api/me` | Signed in |
| GET | `/api/cart` | Signed in |
| GET | `/api/orders` | Signed in |
| POST | `/api/orders` | Signed in |
| POST | `/api/contact` | Signed in |

For protected routes, send the user's Supabase access token:

```http
Authorization: Bearer USER_ACCESS_TOKEN
Content-Type: application/json
```

## Deploy on Render

Create a **Web Service** from this GitHub repository:

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

Add these environment variables in Render:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `FRONTEND_ORIGIN` (the exact deployed frontend origin)
- `NODE_ENV=production`

Render provides the `PORT` environment variable automatically.

## Security notes

- Never add a Supabase `service_role` key or secret key to this folder, frontend code, or GitHub.
- The API verifies the bearer token with Supabase Auth and forwards that token to database requests.
- Database Row Level Security remains responsible for customer data ownership.
- The API does not process card or UPI payments. The current checkout is a college-project/demo order flow.

## Frontend integration

The existing browser frontend currently calls Supabase directly for its current features. These API routes are an additional backend layer and must be configured with a deployed API URL before the frontend is changed to call them.
