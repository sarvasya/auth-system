// ============================================
// server.js
// The main entry point of the backend app.
// Sets up Express, sessions, and routes.
//
// Run with:  node server.js
// (or "npm run dev" if you installed nodemon)
// ============================================

const express = require("express");
const session = require("express-session");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 5000;

// --------------------------------------------
// Middleware
// --------------------------------------------

// Allow the front-end to talk to this server and send cookies
app.use(
  cors({
    origin: "http://localhost:5000", // change if you host the front-end elsewhere
    credentials: true,
  })
);

// Parse incoming JSON request bodies (from fetch() calls)
app.use(express.json());

// Set up sessions so we can remember logged-in users
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback_secret_change_me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JS in the browser can't read the cookie (helps prevent XSS attacks)
      secure: false, // set to true if you deploy with HTTPS
      maxAge: 1000 * 60 * 60 * 24, // session lasts 24 hours
    },
  })
);

// Serve the front-end (HTML/CSS/JS) as static files
app.use(express.static(path.join(__dirname, "..", "frontend")));

// --------------------------------------------
// Routes
// --------------------------------------------
app.use("/api/auth", authRoutes);

// Fallback: send index.html for the root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "login.html"));
});

// --------------------------------------------
// Start the server
// --------------------------------------------
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
