// ============================================
// js/register.js
// Handles the registration form submission
// ============================================

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");
const registerBtn = document.getElementById("registerBtn");

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  registerBtn.disabled = true;
  registerBtn.textContent = "Creating account...";
  hideMessage();

  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || "Registration failed.", "error");
      return;
    }

    showMessage("Account created! Redirecting to login...", "success");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);
  } catch (error) {
    console.error(error);
    showMessage("Could not reach the server. Please try again.", "error");
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = "Register";
  }
});

function showMessage(text, type) {
  registerMessage.textContent = text;
  registerMessage.className = `message ${type}`;
}

function hideMessage() {
  registerMessage.className = "message";
  registerMessage.textContent = "";
}
