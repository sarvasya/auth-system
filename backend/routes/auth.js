// ============================================
// routes/auth.js
// All the authentication-related routes:
//   POST /api/auth/register
//   POST /api/auth/login
//   POST /api/auth/logout
//   GET  /api/auth/me
//
// Uses better-sqlite3, which is SYNCHRONOUS —
// notice there's no "await" in front of the
// database calls (db.prepare(...).run/get).
// ============================================

const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();
const db = require("../config/db");

const SALT_ROUNDS = 10; // how "strong" the password hashing is (10 is a good default)

// --------------------------------------------
// POST /api/auth/register
// Creates a new user account
// --------------------------------------------
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // 1. Basic validation - make sure nothing is missing
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email, and password are all required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    // 2. Check if a user with this email or username already exists
    const existingUser = db
      .prepare("SELECT id FROM users WHERE email = ? OR username = ?")
      .get(email, username);

    if (existingUser) {
      return res.status(409).json({ message: "Username or email is already taken." });
    }

    // 3. Hash the password before storing it
    //    NEVER store plain-text passwords in a database!
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // 4. Insert the new user into the database
    const result = db
      .prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)")
      .run(username, email, passwordHash);

    // 5. Respond with success (never send the password hash back!)
    res.status(201).json({
      message: "Account created successfully. You can now log in.",
      userId: result.lastInsertRowid,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Something went wrong while registering. Please try again." });
  }
});

// --------------------------------------------
// POST /api/auth/login
// Verifies credentials and starts a session
// --------------------------------------------
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // 1. Find the user by email
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (!user) {
      // Keep the message generic so attackers can't tell if the email exists or not
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // 2. Compare the submitted password with the stored hash
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // 3. Success! Save the user's info in the session (server-side, secure)
    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({
      message: "Login successful.",
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Something went wrong while logging in. Please try again." });
  }
});

// --------------------------------------------
// POST /api/auth/logout
// Destroys the current session
// --------------------------------------------
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ message: "Could not log out. Please try again." });
    }
    res.clearCookie("connect.sid"); // clear the session cookie in the browser
    res.json({ message: "Logged out successfully." });
  });
});

// --------------------------------------------
// GET /api/auth/me
// Returns the currently logged-in user (if any)
// Useful for the front-end to check login state
// --------------------------------------------
router.get("/me", (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Not logged in." });
  }
  res.json({
    user: { id: req.session.userId, username: req.session.username },
  });
});

module.exports = router;
