# LaptopGuard – Express.js Backend

This folder contains the Node.js and Express.js REST API for the LaptopGuard Premium Laptop Store project. Supabase provides authentication and the PostgreSQL database.

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project URL
- A Supabase public publishable key

## Backend files

```text
backend/
├── server.js       # Express application, middleware, API routes and server startup
├── package.json    # Dependencies and npm scripts
├── .env.example    # Environment-variable template
└── README.md       # Backend instructions
```

## Setup and run locally

1. Open a terminal in this `backend` folder.
2. Install the packages:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Open `.env` and enter your Supabase project URL and public publishable key.
5. Set `FRONTEND_ORIGIN` to the exact origin used by your frontend. For example, a local Live Server origin may be `http://localhost:5500`.
6. Start the server:

   ```bash
   npm start
   ```

7. Open [http://localhost:3000/api/health](http://localhost:3000/api/health). A successful response should show the API status as `ok`.

For development with Node's watch mode, run `npm run dev`.

## Environment variables

| Variable | Description |
|---|---|
| `PORT` | Port for the API. Defaults to `3000`; hosting providers may supply this automatically. |
| `SUPABASE_URL` | URL of your Supabase project. |
| `SUPABASE_PUBLISHABLE_KEY` | Public publishable key for your Supabase project. |
| `FRONTEND_ORIGIN` | Allowed frontend origin. Multiple exact origins can be comma-separated. |
| `NODE_ENV` | Set to `production` when deployed. |

Use the names shown in `.env.example`. Do not commit your real `.env` file.

## API endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |
| GET | `/api/products` | Public |
| GET | `/api/brands` | Public |
| GET | `/api/categories` | Public |
| GET | `/api/me` | Authentication required |
| PUT | `/api/me` | Authentication required |
| GET | `/api/cart` | Authentication required |
| GET | `/api/orders` | Authentication required |
| POST | `/api/orders` | Authentication required |
| POST | `/api/contact` | Authentication required |

### Authentication for protected endpoints

Send the signed-in user's Supabase access token in the request header:

```http
Authorization: Bearer YOUR_SUPABASE_ACCESS_TOKEN
Content-Type: application/json
```

The API validates the token with Supabase Auth and uses that user's token for database requests. Supabase Row Level Security continues to control access to customer records.

## Deploy with Render

Create a new **Web Service** connected to this GitHub repository and configure:

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`

Add these environment variables in the Render service settings:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `FRONTEND_ORIGIN` — your deployed frontend origin
- `NODE_ENV` — `production`

Render supplies the `PORT` variable automatically. After deployment, test the service's `/api/health` endpoint.

## Security

- Never use a Supabase service-role key or secret key in this API or in frontend code.
- Never commit the real `.env` file.
- Keep Row Level Security enabled for tables containing customer data.
- Protected API requests must include a valid signed-in user's access token.
- The checkout endpoint creates a demo order through the existing database function. This project does not process real card or UPI payments.

## Frontend integration status

The current website frontend still connects directly to Supabase. This Express API is a separate backend service and the frontend has not yet been configured to send its requests to the deployed API URL. Deploying this API alone does not automatically connect it to the website.
