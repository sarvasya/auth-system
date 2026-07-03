// ============================================
// js/login.js
// Handles the login form submission
// ============================================

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginBtn = document.getElementById("loginBtn");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault(); // stop the page from refreshing

  // Grab the values the user typed in
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  // Disable the button while we wait, so the user can't double-submit
  loginBtn.disabled = true;
  loginBtn.textContent = "Logging in...";
  hideMessage();

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // important: sends/receives the session cookie
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      // Server responded with an error (e.g. wrong password)
      showMessage(data.message || "Login failed.", "error");
      return;
    }

    // Success! Redirect to the dashboard
    showMessage("Login successful! Redirecting...", "success");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 800);
  } catch (error) {
    console.error(error);
    showMessage("Could not reach the server. Please try again.", "error");
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "Log In";
  }
});

function showMessage(text, type) {
  loginMessage.textContent = text;
  loginMessage.className = `message ${type}`;
}

function hideMessage() {
  loginMessage.className = "message";
  loginMessage.textContent = "";
}
