// ============================================
// js/dashboard.js
// Checks if the user is logged in. If not,
// redirects them to the login page.
// Also handles the logout button.
// ============================================

const usernameDisplay = document.getElementById("usernameDisplay");
const logoutBtn = document.getElementById("logoutBtn");

// Run this as soon as the page loads
(async function checkLoginStatus() {
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      // Not logged in -> send back to login page
      window.location.href = "login.html";
      return;
    }

    const data = await response.json();
    usernameDisplay.textContent = data.user.username;
  } catch (error) {
    console.error(error);
    window.location.href = "login.html";
  }
})();

// Handle logout button click
logoutBtn.addEventListener("click", async () => {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } catch (error) {
    console.error(error);
  } finally {
    window.location.href = "login.html";
  }
});
