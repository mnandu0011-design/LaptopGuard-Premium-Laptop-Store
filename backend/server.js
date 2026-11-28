require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = Number(process.env.PORT || 3000);

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in backend/.env");
}

const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5500")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("This website origin is not allowed by the API."));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: "20kb" }));

function publicClient() {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

function userClient(accessToken) {
  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

async function requireUser(req, res, next) {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ error: "Sign in is required for this request." });
  }

  const token = match[1];
  const client = userClient(token);
  const { data, error } = await client.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({ error: "Your session is invalid or expired. Please sign in again." });
  }

  req.supabase = client;
  req.user = data.user;
  return next();
}

function sendDatabaseError(res, error, status = 400) {
  console.error("Database request failed:", error.message);
  return res.status(status).json({ error: "The database request could not be completed." });
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "LaptopGuard API" });
});

app.get("/api/products", async (_req, res) => {
  const client = publicClient();
  const { data, error } = await client.from("products").select("*").order("id");
  if (error) return sendDatabaseError(res, error, 500);
  return res.json({ data });
});

app.get("/api/brands", async (_req, res) => {
  const client = publicClient();
  const { data, error } = await client.from("brands").select("*").order("name");
  if (error) return sendDatabaseError(res, error, 500);
  return res.json({ data });
});

app.get("/api/categories", async (_req, res) => {
  const client = publicClient();
  const { data, error } = await client.from("categories").select("*").order("name");
  if (error) return sendDatabaseError(res, error, 500);
  return res.json({ data });
});

app.get("/api/me", requireUser, async (req, res) => {
  const { data, error } = await req.supabase
    .from("profiles")
    .select("id,full_name,email,phone,created_at")
    .eq("id", req.user.id)
    .maybeSingle();

  if (error) return sendDatabaseError(res, error);
  return res.json({ user: { id: req.user.id, email: req.user.email }, profile: data });
});

app.put("/api/me", requireUser, async (req, res) => {
  const fullName = String(req.body.full_name || "").trim();
  const phone = String(req.body.phone || "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ error: "Full name must be between 2 and 120 characters." });
  }
  if (phone && !/^[0-9+\-\s]{7,20}$/.test(phone)) {
    return res.status(400).json({ error: "Enter a valid phone number." });
  }

  const { data, error } = await req.supabase
    .from("profiles")
    .upsert({
      id: req.user.id,
      full_name: fullName,
      email: req.user.email,
      phone: phone || null,
    }, { onConflict: "id" })
    .select("id,full_name,email,phone,created_at")
    .single();

  if (error) return sendDatabaseError(res, error);
  return res.json({ profile: data });
});

app.get("/api/cart", requireUser, async (req, res) => {
  const { data, error } = await req.supabase
    .from("cart")
    .select("id,product_id,quantity,products(name,price,image_url)")
    .eq("user_id", req.user.id)
    .order("id");

  if (error) return sendDatabaseError(res, error);
  return res.json({ data });
});

app.get("/api/orders", requireUser, async (req, res) => {
  const { data, error } = await req.supabase
    .from("orders")
    .select("id,total_amount,order_status,shipping_name,shipping_phone,shipping_address,payment_method,created_at,order_items(product_name,quantity,price)")
    .eq("user_id", req.user.id)
    .order("created_at", { ascending: false });

  if (error) return sendDatabaseError(res, error);
  return res.json({ data });
});

app.post("/api/orders", requireUser, async (req, res) => {
  const name = String(req.body.name || "").trim();
  const phone = String(req.body.phone || "").trim();
  const address = String(req.body.address || "").trim();
  const payment = String(req.body.payment || "");

  if (name.length < 2 || name.length > 120) {
    return res.status(400).json({ error: "Enter a delivery name between 2 and 120 characters." });
  }
  if (!/^[0-9+\-\s]{10,15}$/.test(phone)) {
    return res.status(400).json({ error: "Enter a valid mobile number." });
  }
  if (address.length < 10 || address.length > 500) {
    return res.status(400).json({ error: "Enter a complete delivery address." });
  }
  if (!["UPI", "Card", "Net Banking", "Cash on Delivery"].includes(payment)) {
    return res.status(400).json({ error: "Choose a valid payment method." });
  }

  const { data, error } = await req.supabase.rpc("place_order", {
    p_name: name,
    p_phone: phone,
    p_address: address,
    p_payment: payment,
  });

  if (error) return sendDatabaseError(res, error);
  return res.status(201).json({ message: "Order placed successfully.", order_id: data });
});

app.post("/api/contact", requireUser, async (req, res) => {
  const fullName = String(req.body.full_name || "").trim();
  const email = String(req.body.email || "").trim();
  const message = String(req.body.message || "").trim();

  if (fullName.length < 2 || fullName.length > 120) {
    return res.status(400).json({ error: "Enter a valid name." });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (message.length < 2 || message.length > 3000) {
    return res.status(400).json({ error: "Message must be between 2 and 3000 characters." });
  }

  const { data, error } = await req.supabase
    .from("contact_messages")
    .insert({ user_id: req.user.id, full_name: fullName, email, message })
    .select("id,created_at")
    .single();

  if (error) return sendDatabaseError(res, error);
  return res.status(201).json({ message: "Contact message saved.", data });
});

app.use((error, _req, res, _next) => {
  console.error("API error:", error.message);
  res.status(500).json({ error: "An unexpected API error occurred." });
});

app.listen(PORT, () => {
  console.log(`LaptopGuard API listening on port ${PORT}`);
});
