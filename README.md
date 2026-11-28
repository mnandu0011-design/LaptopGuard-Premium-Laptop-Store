# 💻 LaptopGuard – Premium Laptop Store.

**LaptopGuard** is a premium laptop shopping website designed to help customers explore and discover laptops from popular technology brands. It provides a modern shopping interface with a professional black-and-gold theme.

## 🌟 About the Project

LaptopGuard is an online laptop-selling platform where customers can explore different laptop brands, browse laptop collections, view product information and discover laptops according to their needs.

The website aims to provide a simple, attractive and user-friendly laptop shopping experience.

## ✨ Features

- Premium homepage design.
- Laptop product showcase.
- Multiple laptop brands.
- Brand-wise laptop browsing.
- Gaming, Business and Student laptop collections.
- Laptop product images.
- Product information and specifications.
- Search and browsing interface.
- Wishlist interface.
- Shopping cart interface.
- About Us page.
- Contact Us page.
- Responsive website design.

## 🏷️ Available Laptop Brands

- Apple
- Dell
- HP
- Lenovo
- ASUS
- Acer
- MSI
- Samsung

## 🛠️ Technologies Used

- **HTML5** – Website structure.
- **CSS3** – Styling and layout.
- **JavaScript** – Website interactions and functionality.
- **Node.js + Express** – Backend REST API.
- **Supabase Auth + PostgreSQL** – Authentication, database and Row Level Security.

## 📁 Project Structure

```text
LaptopGuard/
├── index.html                 # Website structure
├── css/
│   └── styles.css             # All website styles
├── js/
│   ├── app.js                 # Main website functionality and routing
│   ├── supabase.js            # Supabase client configuration
│   ├── auth.js                # Sign in, sign up and session handling
│   └── user-page.js           # Customer profile, cart, wishlist and orders
├── supabase/
│   └── migrations/            # Database schema and security migrations
├── backend/
│   ├── server.js               # Express API routes and authentication
│   ├── package.json            # Backend dependencies and scripts
│   ├── .env.example            # Backend environment variable template
│   └── README.md               # Backend setup and API documentation
├── .gitignore
└── README.md
```

The frontend is separated into HTML, CSS and JavaScript files. Supabase provides the hosted backend services (Authentication, PostgreSQL database, Row Level Security and database functions).

## 🚀 How to Run the Project

1. Download or clone this repository.
2. Open the LaptopGuard project folder.
3. Locate the `index.html` file.
4. Double-click `index.html`.
5. The website will open in your browser.

No additional installation is required to open the website locally.

## 🎯 Project Objective

The main objective of LaptopGuard is to develop a user-friendly laptop shopping platform where customers can explore different laptop brands, browse products and discover laptops based on their requirements.

## 👨‍💻 Project Developed By

**MARAMREDDY SHIVA NANDHESWARA REDDY**

## 📌 Project Information

| Details | Information |
|---|---|
| Project Name | LaptopGuard |
| Project Type | E-Commerce Website |
| Domain | Web Development |
| Main File | index.html |
| Technologies | HTML, CSS, JavaScript |
| Developer | MARAMREDDY SHIVA NANDHESWARA REDDY |

## 📄 License

This project is developed for educational and portfolio purposes.

---

⭐ **Thank you for visiting LaptopGuard!**

## Supabase setup (GitHub Pages)

This static website uses Supabase Auth and the Supabase Data API from the browser. The frontend uses only the project's public publishable key; never place a service-role or secret key in this repository.

1. In Supabase, open **Authentication → URL Configuration**.
2. Set **Site URL** to `https://mnandu0011-design.github.io/LaptopGuard-Premium-Laptop-Store/`.
3. Add that exact URL under **Redirect URLs**. Also add `http://localhost:5500/**` if using VS Code Live Server locally.
4. Under **Authentication → Providers → Email**, enable email/password sign-in and decide whether email confirmation is required. If enabled, users must click the confirmation email before password login works.
5. In **Project Settings → API**, use the Project URL and publishable key in `js/supabase.js`. Never use the service_role key in browser code.
6. The GitHub Pages deployment is static hosting; it does not run a private backend server. Supabase Auth, Postgres, RLS and RPCs provide the backend services.

## User page and customer data

- Open **User Page** in the site navigation or visit `#/user` after deployment.
- Signed-in users can view/edit their profile, cart, wishlist and order history.
- Cart updates use the existing `cart` table and its unique `(user_id, product_id)` key. The customer's rows are isolated by RLS.
- Order history is read-only for customers. Checkout uses the existing validated `place_order` RPC; customers cannot directly edit order status.

## Verify

1. Open the deployed GitHub Pages URL and create an account using an email you can access.
2. If email confirmation is enabled, click the message's confirmation link and return to the same GitHub Pages site.
3. Sign in and open **User Page**. Save a profile name/phone.
4. Add a laptop to cart, open Cart, and change its quantity. In Supabase **Table Editor → public.cart**, verify the signed-in user's `user_id`, `product_id` and `quantity`.
5. Open **public.profiles** to verify profile details and **public.wishlist** for saved items. Place a demo order to test **public.orders** and **public.order_items**.
6. Sign out, then sign in again; the cart, saved items and orders should load from Supabase.

The SQL applied to the connected Supabase project is tracked in `supabase/migrations/20261128091600_laptopguard_cart_rls_and_account_indexes.sql`.


## Backend API (Node.js + Express)

The `backend/` folder contains a REST API for products, brands, categories, customer profiles, cart, orders and contact messages. It verifies Supabase user access tokens and uses the signed-in user's database permissions so Row Level Security continues to protect customer data.

To run it locally, open the `backend/` folder, run `npm install`, copy `.env.example` to `.env`, fill in the Supabase URL and publishable key, then run `npm start`. See [backend/README.md](backend/README.md) for all endpoints and Render deployment settings.

The current frontend continues to use its existing direct Supabase integration. The new Express API is available as a separate backend service and the frontend must be configured to call its deployed URL before those pages use the API.
