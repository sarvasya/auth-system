# 🔐 User Authentication System

A beginner-friendly, full-stack authentication system built with:

- **Frontend:** HTML, CSS, vanilla JavaScript
- **Backend:** Node.js + Express
- **Database:** SQLite (a single local file — no database server to install!)
- **Security:** bcrypt (password hashing) + express-session (login sessions)

Users can **register**, **log in**, view a **dashboard**, and **log out**.

---

## 📁 Project Structure

```
auth-system/
├── backend/
│   ├── config/
│   │   └── db.js            # SQLite connection + auto table creation
│   ├── routes/
│   │   └── auth.js          # Register / Login / Logout / Me routes
│   ├── server.js            # Main Express app
│   ├── package.json         # Node dependencies
│   ├── .env.example         # Sample environment variables
│   └── database.db          # Created automatically the first time you run the app
├── frontend/
│   ├── css/
│   │   └── style.css        # Shared styling
│   ├── js/
│   │   ├── login.js
│   │   ├── register.js
│   │   └── dashboard.js
│   ├── login.html
│   ├── register.html
│   └── dashboard.html
├── database/
│   └── schema.sql           # Reference copy of the table structure (not required to run)
└── README.md
```

---

## ⚙️ How It Works (High Level)

1. **Register:** User fills the form → password is hashed with **bcrypt** → user is saved in SQLite. The plain password is never stored.
2. **Login:** User submits email + password → server looks up the user → compares the password to the stored hash using bcrypt → if it matches, a **session** is created and a cookie is sent to the browser.
3. **Dashboard:** The page asks the server "am I logged in?" (`GET /api/auth/me`). If yes, it shows the username. If no, it redirects to login.
4. **Logout:** Destroys the session on the server and clears the cookie.

**No separate database server required.** SQLite stores everything in a single file (`backend/database.db`) that's created automatically the first time you run the app — there's nothing to install, configure, or start.

---

## 🛠️ Setup Instructions

### 1. Install prerequisites
The only thing you need installed is:
- [Node.js](https://nodejs.org/) (v18+ recommended)

That's it — no MySQL, no Postgres, no separate database software.

### 2. Configure environment variables
```bash
cd backend
cp .env.example .env
```
The defaults in `.env` already work out of the box:
```
DB_PATH=database.db
PORT=5000
SESSION_SECRET=some_long_random_string
```
(Feel free to change `SESSION_SECRET` to your own random string.)

### 3. Install dependencies
```bash
cd backend
npm install
```

### 4. Run the server
```bash
npm start
```
You should see:
```
✅ Connected to SQLite database at: /path/to/auth-system/backend/database.db
🚀 Server running at http://localhost:5000
```
The very first time you run this, a new `database.db` file is created automatically in the `backend` folder, along with the `users` table inside it.

### 5. Open the app
Go to **http://localhost:5000** in your browser. You'll land on the login page. Click "Register here" to create your first account.

---

## 🔌 API Reference

| Method | Endpoint             | Description                     | Body                                |
|--------|-----------------------|----------------------------------|--------------------------------------|
| POST   | `/api/auth/register`  | Create a new account            | `{ username, email, password }`      |
| POST   | `/api/auth/login`     | Log in                          | `{ email, password }`                |
| POST   | `/api/auth/logout`    | Log out (destroys session)      | —                                     |
| GET    | `/api/auth/me`        | Get the currently logged-in user| —                                     |

All responses are JSON. Errors return an appropriate HTTP status code (400, 401, 409, 500) with a `message` field.

---

## 🗄️ Peeking at Your Data

Since SQLite is just a file, you can inspect it with any SQLite viewer:

- **DB Browser for SQLite** (free, GUI): https://sqlitebrowser.org — open `backend/database.db` directly.
- **VS Code extension:** search the Extensions panel for "SQLite Viewer" and open `database.db` right inside the editor.
- **Command line:** if you have the `sqlite3` CLI tool, run:
  ```bash
  sqlite3 backend/database.db "SELECT id, username, email, created_at FROM users;"
  ```

---

## 🔒 Security Notes (Why It's Built This Way)

- **Passwords are hashed with bcrypt**, never stored in plain text. Even if someone got the `database.db` file, raw passwords aren't exposed.
- **Parameterized SQL queries** (`?` placeholders) are used everywhere to prevent **SQL injection**.
- **httpOnly cookies** prevent malicious JavaScript from stealing the session cookie (helps prevent XSS-based session theft).
- **Generic error messages** on login ("Invalid email or password") prevent attackers from figuring out which emails are registered.
- For production, you should also:
  - Serve the app over **HTTPS** and set `cookie.secure = true`.
  - Add **rate limiting** on the login/register routes (e.g. with `express-rate-limit`) to prevent brute-force attacks.
  - Back up `database.db` regularly, and keep it out of version control.
  - Consider switching to MySQL/Postgres if you expect heavy concurrent traffic — SQLite is great for small-to-medium apps but isn't built for high-concurrency writes.

---

## 🚀 Optional Upgrade: Passport.js

This project uses bcrypt + express-session directly so beginners can see exactly what's happening under the hood. Once you're comfortable, you can swap the login logic for **Passport.js** with the `passport-local` strategy — it standardizes authentication and makes it easy to later add "Login with Google/GitHub" using other Passport strategies.

---

## 🧪 Testing It Out

1. Go to `/register.html`, create an account.
2. You'll be redirected to `/login.html` — log in with the same email/password.
3. You'll land on `/dashboard.html`, which greets you by username.
4. Click **Log Out** — you're sent back to the login page, and visiting `/dashboard.html` directly will now redirect you back to login (since you're no longer authenticated).

---

## 🧰 Troubleshooting

- **`npm install` fails while building better-sqlite3** → This usually means npm is trying to compile from source instead of using a prebuilt binary. Make sure you're on a supported Node version (18+), then try deleting `node_modules` and `package-lock.json` and running `npm install` again. On Windows, installing the "Desktop development with C++" workload from Visual Studio Build Tools fixes this if it persists.
- **`Cannot find module 'better-sqlite3'`** → Run `npm install` again inside the `backend` folder.
- **Port already in use** → Change `PORT` in `.env` to something else, e.g. `5050`.
- **Blank page or CORS errors** → Make sure you're visiting the app via `http://localhost:5000` (served by Express itself), not opening the HTML files directly from disk.
- **Want a fresh start?** → Just delete `backend/database.db` and restart the server — a brand new empty database will be created automatically.
