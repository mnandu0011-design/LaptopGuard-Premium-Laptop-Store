# LaptopGuard – Premium Laptop Store

LaptopGuard is a college web-development project for an online laptop store. Customers can browse laptop brands and products, view product information, and use account, wishlist, cart, and demo-order features.

## Project features

- Responsive laptop-store interface with a black-and-gold theme.
- Product browsing, search, and brand/category collections.
- Sign-up, sign-in, and customer session handling.
- Customer profile, wishlist, and shopping cart.
- Demo checkout and order history.
- Contact form.
- Supabase database with Row Level Security (RLS).
- Separate Node.js + Express.js REST API in the `backend/` folder.

## Technologies

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Frontend functionality |
| Node.js | Backend JavaScript runtime |
| Express.js | Backend REST API |
| Supabase Auth | User authentication |
| Supabase PostgreSQL | Application database |
| GitHub | Source-code repository |

## Project structure

```text
LaptopGuard/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── supabase.js
│   ├── auth.js
│   └── user-page.js
├── supabase/
│   └── migrations/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── README.md
├── .gitignore
└── README.md
```

## Run the frontend

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Start the website using the Live Server extension, or use another static web server.
4. Open the local URL provided by the server.

The frontend currently connects directly to Supabase using the project URL and a public publishable key configured in `js/supabase.js`.

## Supabase configuration

1. Open your Supabase project.
2. In **Project Settings → API**, copy the project URL and public publishable key.
3. Configure those values in `js/supabase.js` as required by the existing file.
4. In **Authentication → URL Configuration**, add the local frontend URL to the allowed redirect URLs.
5. Apply the SQL migration files in `supabase/migrations/` to the project if they have not already been applied.

**Security:** Only use the Supabase public publishable key in browser code. Never put a Supabase service-role key or secret key in frontend files or commit it to GitHub. Database access must remain protected by Row Level Security.

## Run the Express.js backend

The Express API is a separate service from the static frontend. To run it locally:

1. Open a terminal in the `backend/` folder.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to a file named `.env`.
4. Add the Supabase project URL and public publishable key to `.env`.
5. Set `FRONTEND_ORIGIN` to the exact origin of your local frontend.
6. Start the API with `npm start`.
7. Check `http://localhost:3000/api/health`.

See [backend/README.md](backend/README.md) for environment variables, API routes, and deployment notes.

### Important integration note

The current frontend still uses its existing direct Supabase integration. The Express API is available as a separate backend service; the frontend has not yet been switched to call the Express API. Deploying the frontend as a static site does not start the Express server.

## API endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/health` | Public |
| GET | `/api/products` | Public |
| GET | `/api/brands` | Public |
| GET | `/api/categories` | Public |
| GET | `/api/me` | Signed-in user |
| PUT | `/api/me` | Signed-in user |
| GET | `/api/cart` | Signed-in user |
| GET | `/api/orders` | Signed-in user |
| POST | `/api/orders` | Signed-in user |
| POST | `/api/contact` | Signed-in user |

## Deployment

- **Frontend:** Can be hosted on GitHub Pages or another static hosting provider.
- **Express backend:** Can be deployed separately as a Node.js web service, for example on Render. Set the service root directory to `backend`, build command to `npm install`, and start command to `npm start`.
- Configure the backend environment variables in the hosting provider. Do not upload the real `.env` file to GitHub.

The frontend must be configured to use the deployed API URL before it can use the Express API.

## Project developer

**Name:** MARAMREDDY SHIVA NANDHESWARA REDDY

## Project objective

The objective of LaptopGuard is to demonstrate the development of a laptop-store website with a frontend, user authentication, database storage, and a Node.js/Express backend.

## License

This project is developed for educational purposes.
