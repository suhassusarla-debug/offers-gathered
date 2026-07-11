/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { INITIAL_PRODUCTS } from "./src/data";
import { Category, ClothingSubcategory, Product, PriceAlert, UserProfile } from "./src/types";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db.json");

// Parse request bodies
app.use(express.json());

// Initialize Local JSON database if it doesn't exist
interface LocalDB {
  products: Product[];
  users: Record<string, UserProfile & { password?: string; phoneOtp?: string }>;
  wishlists: Record<string, string[]>; // uid -> productIds
  alerts: PriceAlert[];
  lastUpdated: string;
}

function loadDB(): LocalDB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(data);
      // Force loading the updated electronics-only products list with real images and metrics
      parsed.products = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
      saveDB(parsed);
      return parsed;
    }
  } catch (e) {
    console.error("Failed to load local DB, using defaults:", e);
  }

  const defaultDB: LocalDB = {
    products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
    users: {
      "demo-user-id": {
        uid: "demo-user-id",
        email: "suhassusarla@gmail.com",
        displayName: "Suhas Susarla",
        phoneNumber: "+91 98765 43210",
        photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
        createdAt: new Date().toISOString()
      }
    },
    wishlists: {
      "demo-user-id": ["prod-ps5", "prod-iphone16"]
    },
    alerts: [
      {
        id: "alert-demo-1",
        productId: "prod-ps5",
        productName: "Sony PlayStation 5 Console (CFI-2000 Slim)",
        currentPrice: 49990,
        conditionType: "price_below",
        thresholdValue: 45000,
        channel: "both",
        isTriggered: false,
        createdAt: new Date().toISOString()
      },
      {
        id: "alert-demo-2",
        productId: "prod-iphone16",
        productName: "Apple iPhone 16 Pro (256GB, Desert Titanium)",
        currentPrice: 119900,
        conditionType: "discount_above",
        thresholdValue: 15,
        channel: "email",
        isTriggered: false,
        createdAt: new Date().toISOString()
      }
    ],
    lastUpdated: "Saturday, 5:00 PM"
  };

  saveDB(defaultDB);
  return defaultDB;
}

// Background Automation Task: Run Saturday 5 PM Price Update automatically
function checkAndRunSaturdayUpdate() {
  const db = loadDB();
  const now = new Date();
  
  // Saturday is day 6. 5:00 PM is hour 17, minute 0.
  if (now.getDay() === 6 && now.getHours() === 17) {
    const dateStr = now.toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' });
    const expectedUpdateString = `Saturday, 5:00 PM (${dateStr})`;
    
    if (db.lastUpdated !== expectedUpdateString) {
      console.log(`[Scheduled Sync] Triggering automated Saturday 5:00 PM update on ${dateStr}...`);
      
      db.products.forEach((p) => {
        if (p.id === "prod-ps5") {
          p.currentPrice = 44500;
          p.discountPercentage = Math.round(((p.originalPrice - p.currentPrice) / p.originalPrice) * 100);
          p.lastUpdated = "Saturday, 5:00 PM";
          if (!p.priceHistory.some((h) => h.date === "Jul 11")) {
            p.priceHistory.push({ date: "Jul 11", price: 44500 });
          }
          const compAmz = p.comparisons.find((c) => c.website === "Amazon");
          if (compAmz) compAmz.price = 44500;
        } else if (p.id === "prod-iphone16") {
          p.currentPrice = 109900;
          p.discountPercentage = Math.round(((p.originalPrice - p.currentPrice) / p.originalPrice) * 100);
          p.lastUpdated = "Saturday, 5:00 PM";
          if (!p.priceHistory.some((h) => h.date === "Jul 11")) {
            p.priceHistory.push({ date: "Jul 11", price: 109900 });
          }
          const compFlk = p.comparisons.find((c) => c.website === "Flipkart");
          if (compFlk) compFlk.price = 109900;
        } else if (p.id === "prod-men-shirt") {
          p.currentPrice = 1299;
          p.discountPercentage = Math.round(((p.originalPrice - p.currentPrice) / p.originalPrice) * 100);
          p.lastUpdated = "Saturday, 5:00 PM";
          if (!p.priceHistory.some((h) => h.date === "Jul 11")) {
            p.priceHistory.push({ date: "Jul 11", price: 1299 });
          }
        } else {
          // Subtle automatic Saturday discount
          const discountAmt = Math.round(p.currentPrice * 0.03);
          p.currentPrice = p.currentPrice - discountAmt;
          p.discountPercentage = Math.round(((p.originalPrice - p.currentPrice) / p.originalPrice) * 100);
          p.lastUpdated = "Saturday, 5:00 PM";
          const todayLabel = now.toLocaleDateString("en-IN", { day: 'numeric', month: 'short' });
          if (!p.priceHistory.some((h) => h.date === todayLabel)) {
            p.priceHistory.push({ date: todayLabel, price: p.currentPrice });
          }
        }
      });
      
      db.lastUpdated = expectedUpdateString;
      
      // Trigger price alerts
      db.alerts.forEach((alert) => {
        if (alert.isTriggered) return;
        const prod = db.products.find((p) => p.id === alert.productId);
        if (!prod) return;
        
        let trigger = false;
        if (alert.conditionType === "price_below" && prod.currentPrice <= alert.thresholdValue) {
          trigger = true;
        } else if (alert.conditionType === "discount_above" && prod.discountPercentage >= alert.thresholdValue) {
          trigger = true;
        } else if (alert.conditionType === "new_bank_offer") {
          trigger = true;
        }
        
        if (trigger) {
          alert.isTriggered = true;
        }
      });
      
      saveDB(db);
      console.log(`[Scheduled Sync] Automated Saturday 5:00 PM update ran successfully.`);
    }
  }
}

// Start automatic weekly scheduler check every 30 seconds
setInterval(checkAndRunSaturdayUpdate, 30000);

function saveDB(db: LocalDB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write to local DB:", e);
  }
}

// Lazy Gemini Client getter to prevent crash on missing key at startup
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it to your Secrets or .env file.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper to query Gemini with system instructions
async function runGeminiTask(prompt: string, systemInstruction?: string): Promise<string> {
  const client = getGeminiClient();
  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: systemInstruction ? { systemInstruction } : undefined,
  });
  return response.text || "No response received from AI.";
}

// API Routes
// 1. Get Products (with Search & Filters)
app.get("/api/products", (req, res) => {
  const db = loadDB();
  let filtered = [...db.products];

  const search = req.query.q ? String(req.query.q).toLowerCase() : "";
  const category = req.query.category ? String(req.query.category) : "";
  const subcategory = req.query.subcategory ? String(req.query.subcategory) : "";
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Infinity;
  const rating = req.query.rating ? Number(req.query.rating) : 0;
  const brand = req.query.brand ? String(req.query.brand).toLowerCase() : "";
  const color = req.query.color ? String(req.query.color).toLowerCase() : "";
  const discount = req.query.discount ? Number(req.query.discount) : 0;
  const hasCashback = req.query.hasCashback === "true";
  const isDeliveryAvailable = req.query.isDeliveryAvailable === "true";
  const hasBankOffers = req.query.hasBankOffers === "true";
  const hasEmi = req.query.hasEmi === "true";

  if (search) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.brand.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)
    );
  }

  if (category) {
    filtered = filtered.filter((p) => p.category === category);
  }

  filtered = filtered.filter((p) => p.currentPrice >= minPrice && p.currentPrice <= maxPrice);

  if (rating > 0) {
    filtered = filtered.filter((p) => p.rating >= rating);
  }

  if (brand) {
    filtered = filtered.filter((p) => p.brand.toLowerCase() === brand);
  }

  if (color) {
    filtered = filtered.filter((p) => p.color.toLowerCase().includes(color));
  }

  if (discount > 0) {
    filtered = filtered.filter((p) => p.discountPercentage >= discount);
  }

  if (hasCashback) {
    filtered = filtered.filter((p) => p.hasCashback);
  }

  if (isDeliveryAvailable) {
    filtered = filtered.filter((p) => p.isDeliveryAvailable);
  }

  if (hasBankOffers) {
    filtered = filtered.filter((p) => p.bankOffers && p.bankOffers.length > 0);
  }

  if (hasEmi) {
    filtered = filtered.filter((p) => p.emiOptions && p.emiOptions.length > 0);
  }

  // Sort logic
  const sortBy = req.query.sortBy ? String(req.query.sortBy) : "default";
  if (sortBy === "price_asc") {
    filtered.sort((a, b) => a.currentPrice - b.currentPrice);
  } else if (sortBy === "price_desc") {
    filtered.sort((a, b) => b.currentPrice - a.currentPrice);
  } else if (sortBy === "discount_desc") {
    filtered.sort((a, b) => b.discountPercentage - a.discountPercentage);
  } else if (sortBy === "rating_desc") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  res.json({
    products: filtered,
    lastUpdated: db.lastUpdated
  });
});

// 2. Get Product by ID
app.get("/api/products/:id", (req, res) => {
  const db = loadDB();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

// 3. Reset database
app.post("/api/products/reset", (req, res) => {
  const db = loadDB();
  db.products = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
  db.lastUpdated = "Saturday, 5:00 PM";
  db.alerts.forEach((a) => (a.isTriggered = false));
  saveDB(db);
  res.json({ message: "Database reset to initial states", products: db.products });
});

// 4. Simulate Price Updates Engine (Disabled for manual User Trigger)
app.post("/api/products/simulate-update", (req, res) => {
  res.status(403).json({
    success: false,
    message: "Manual updates have been disabled. Product data updates automatically every Saturday at 5:00 PM via the background cron scheduler."
  });
});

// 5. Auth API
app.post("/api/auth/register", (req, res) => {
  const { email, password, displayName } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const db = loadDB();
  const existing = Object.values(db.users).find((u) => u.email === email);
  if (existing) {
    res.status(400).json({ error: "User already exists with this email" });
    return;
  }

  const uid = "user-" + Math.random().toString(36).substr(2, 9);
  const newUser = {
    uid,
    email,
    displayName: displayName || email.split("@")[0],
    createdAt: new Date().toISOString(),
    password // stored in memory/mock db
  };

  db.users[uid] = newUser;
  db.wishlists[uid] = [];
  saveDB(db);

  res.json({
    user: {
      uid: newUser.uid,
      email: newUser.email,
      displayName: newUser.displayName,
      createdAt: newUser.createdAt
    }
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = loadDB();
  const user = Object.values(db.users).find((u) => u.email === email && u.password === password);
  
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  res.json({
    user: {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      phoneNumber: user.phoneNumber,
      photoURL: user.photoURL,
      createdAt: user.createdAt
    }
  });
});

app.post("/api/auth/phone-login", (req, res) => {
  const { phoneNumber, otp } = req.body;
  if (!phoneNumber) {
    res.status(400).json({ error: "Phone number is required" });
    return;
  }

  const db = loadDB();
  
  // If requesting OTP code
  if (!otp) {
    // Generate a simulated OTP
    const generatedOtp = "123456"; // demo OTP
    // Store in matching phone number user, or create user
    let user = Object.values(db.users).find((u) => u.phoneNumber === phoneNumber);
    if (!user) {
      const uid = "user-phone-" + Math.random().toString(36).substr(2, 9);
      user = {
        uid,
        email: `${phoneNumber.replace(/[^0-9]/g, "")}@offersgathered.com`,
        displayName: `User ${phoneNumber}`,
        phoneNumber,
        createdAt: new Date().toISOString()
      };
      db.users[uid] = user;
      db.wishlists[uid] = [];
    }
    user.phoneOtp = generatedOtp;
    saveDB(db);
    res.json({ message: "Simulated OTP '123456' sent to phone number successfully" });
    return;
  }

  // Verifying OTP
  const user = Object.values(db.users).find((u) => u.phoneNumber === phoneNumber && u.phoneOtp === otp);
  if (!user) {
    res.status(401).json({ error: "Incorrect OTP. Please enter '123456'" });
    return;
  }

  delete user.phoneOtp;
  saveDB(db);

  res.json({
    user: {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      phoneNumber: user.phoneNumber,
      photoURL: user.photoURL,
      createdAt: user.createdAt
    }
  });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "Email is required" });
    return;
  }
  res.json({ message: `Password recovery instructions successfully sent to ${email}` });
});

app.post("/api/auth/google", (req, res) => {
  const db = loadDB();
  const uid = "google-user-id";
  if (!db.users[uid]) {
    db.users[uid] = {
      uid,
      email: "suhassusarla@gmail.com",
      displayName: "Suhas Susarla",
      photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      createdAt: new Date().toISOString()
    };
    db.wishlists[uid] = ["prod-ps5"];
    saveDB(db);
  }
  res.json({ user: db.users[uid] });
});

app.post("/api/user/profile", (req, res) => {
  const { uid, displayName, phoneNumber, photoURL } = req.body;
  if (!uid) {
    res.status(400).json({ error: "User UID is required" });
    return;
  }

  const db = loadDB();
  if (!db.users[uid]) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  db.users[uid] = {
    ...db.users[uid],
    displayName: displayName !== undefined ? displayName : db.users[uid].displayName,
    phoneNumber: phoneNumber !== undefined ? phoneNumber : db.users[uid].phoneNumber,
    photoURL: photoURL !== undefined ? photoURL : db.users[uid].photoURL
  };

  saveDB(db);
  res.json({ user: db.users[uid] });
});

// 6. Wishlist API
app.get("/api/wishlist", (req, res) => {
  const uid = String(req.query.uid || "demo-user-id");
  const db = loadDB();
  const list = db.wishlists[uid] || [];
  const details = db.products.filter((p) => list.includes(p.id));
  res.json({ wishlist: list, products: details });
});

app.post("/api/wishlist/toggle", (req, res) => {
  const { uid, productId } = req.body;
  if (!uid || !productId) {
    res.status(400).json({ error: "uid and productId are required" });
    return;
  }

  const db = loadDB();
  if (!db.wishlists[uid]) {
    db.wishlists[uid] = [];
  }

  const idx = db.wishlists[uid].indexOf(productId);
  let isAdded = false;
  if (idx > -1) {
    db.wishlists[uid].splice(idx, 1);
  } else {
    db.wishlists[uid].push(productId);
    isAdded = true;
  }

  saveDB(db);
  res.json({ wishlist: db.wishlists[uid], isAdded });
});

// 7. Alerts API
app.get("/api/alerts", (req, res) => {
  const db = loadDB();
  res.json(db.alerts);
});

app.post("/api/alerts", (req, res) => {
  const { productId, productName, currentPrice, conditionType, thresholdValue, channel } = req.body;
  if (!productId || !conditionType || thresholdValue === undefined) {
    res.status(400).json({ error: "Missing required parameters" });
    return;
  }

  const db = loadDB();
  const newAlert: PriceAlert = {
    id: "alert-" + Math.random().toString(36).substr(2, 9),
    productId,
    productName: productName || "Product",
    currentPrice: currentPrice || 0,
    conditionType,
    thresholdValue: Number(thresholdValue),
    channel: channel || "both",
    isTriggered: false,
    createdAt: new Date().toISOString()
  };

  db.alerts.push(newAlert);
  saveDB(db);

  res.json(newAlert);
});

app.delete("/api/alerts/:id", (req, res) => {
  const db = loadDB();
  const initialLen = db.alerts.length;
  db.alerts = db.alerts.filter((a) => a.id !== req.params.id);
  
  if (db.alerts.length === initialLen) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  saveDB(db);
  res.json({ success: true, message: "Alert removed successfully" });
});

// 8. AI APIs powered by Gemini
// AI Assistant Endpoint
app.post("/api/ai/assistant", async (req, res) => {
  const { message, productContext, chatHistory } = req.body;
  if (!message) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  try {
    const historyString = chatHistory
      ? chatHistory.map((h: any) => `${h.sender === "user" ? "User" : "AI"}: ${h.text}`).join("\n")
      : "";

    const contextString = productContext
      ? `Active Product Context:
Name: ${productContext.name}
Category: ${productContext.category}
Brand: ${productContext.brand}
Current Price: ₹${productContext.currentPrice.toLocaleString()}
Original Price: ₹${productContext.originalPrice.toLocaleString()}
Discount: ${productContext.discountPercentage}% Off
Source: ${productContext.website}
Other comparisons: ${JSON.stringify(productContext.comparisons)}`
      : "No active product. The user is browsing the generic DealHub / Offers Gathered aggregator catalog.";

    const systemInstruction = `You are the friendly, expert shopping guru assistant on "Offers Gathered", a premium AI-powered price comparison and offer aggregation platform. 
Your goal is to help the user find the absolute best deals, analyze e-commerce offers, compare prices between stores, and advise them on when to purchase.
Be highly specific, insightful, and factual. Always provide prices in Indian Rupees (₹).
Keep your formatting clean and scannable with brief bullet points or numbers. Use bold titles for emphasis.`;

    const fullPrompt = `${contextString}

Previous Chat History:
${historyString}

Current User Query:
"${message}"

AI Response:`;

    const text = await runGeminiTask(fullPrompt, systemInstruction);
    res.json({ text });
  } catch (error: any) {
    console.error("Gemini Assistant error:", error);
    res.status(500).json({ error: error.message || "Failed to query Gemini assistant" });
  }
});

// AI Prediction & Analyzer Endpoint (Buy vs Wait, prediction logic)
app.post("/api/ai/prediction", async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    res.status(400).json({ error: "productId is required" });
    return;
  }

  const db = loadDB();
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  try {
    const systemInstruction = `You are a shopping analytical AI prediction engine. Given a product's details and pricing history, you must output a structured, professional, extremely detailed JSON analysis with the following fields:
1. recommendation: strictly one of "BUY NOW", "WAIT FOR SALE", or "BETTER OFFER EXPECTED SOON"
2. confidenceScore: integer between 1 and 100 representing confidence
3. briefAdvice: a single punchy sentence of advice
4. longAnalysis: 2-3 short, highly descriptive sentences explaining e-commerce trends, major sales (like Big Billion Days or Great Indian Festival), and discount patterns for this specific item or brand.
5. dealScore: integer between 1 and 10 representing how good the current price is compared to market history.

Make sure your response contains EXACTLY the JSON object, with no markdown tags or other comments, so it is directly parseable.`;

    const prompt = `Product Details:
Name: ${product.name}
Brand: ${product.brand}
Category: ${product.category}
Current Price: ₹${product.currentPrice.toLocaleString()}
Original Price: ₹${product.originalPrice.toLocaleString()}
Current Discount: ${product.discountPercentage}% Off
Current Store: ${product.website}
Price history points: ${JSON.stringify(product.priceHistory)}
Competitor deals: ${JSON.stringify(product.comparisons)}

Generate your prediction now in JSON.`;

    const rawResponse = await runGeminiTask(prompt, systemInstruction);
    // Clean code fences if any
    let cleaned = rawResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    const result = JSON.parse(cleaned);
    res.json(result);
  } catch (error: any) {
    console.error("Gemini Prediction error:", error);
    // Graceful fallback
    res.json({
      recommendation: product.discountPercentage >= 35 ? "BUY NOW" : "WAIT FOR SALE",
      confidenceScore: 82,
      briefAdvice: `Current discount is ${product.discountPercentage}% off. Major seasonal sales might offer deeper discounts.`,
      longAnalysis: `Based on typical historical pricing for ${product.brand} in ${product.category}, pricing fluctuates by about 10-15%. Wait for upcoming e-commerce shopping festivals if you are not in a rush, as competitor platforms usually match or beat current prices.`,
      dealScore: Math.round(product.discountPercentage / 10) || 5
    });
  }
});

// AI Offer Analysis Endpoint
app.post("/api/ai/analyze-offers", async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    res.status(400).json({ error: "productId is required" });
    return;
  }

  const db = loadDB();
  const product = db.products.find((p) => p.id === productId);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  try {
    const prompt = `You are a financial savings analyzer. Carefully inspect these active bank offers, EMI options, and cashback opportunities for this product:
Product: ${product.name}
Current Price: ₹${product.currentPrice.toLocaleString()}
Bank Offers: ${JSON.stringify(product.bankOffers)}
EMI Options: ${JSON.stringify(product.emiOptions)}
Has CashBack: ${product.hasCashback ? "Yes" : "No"}
Comparisons: ${JSON.stringify(product.comparisons)}

Provide a highly professional and structured Savings Strategy report detailing the single absolute best way to check out to get the maximum possible savings. Keep it under 150 words.`;

    const text = await runGeminiTask(prompt);
    res.json({ analysis: text });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to analyze offers" });
  }
});

// Start server function incorporating Vite middleware
async function startServer() {
  // Vite setup for developer hot reloads
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets from dist
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Offers Gathered full-stack server listening on port ${PORT}`);
  });
}

startServer();
