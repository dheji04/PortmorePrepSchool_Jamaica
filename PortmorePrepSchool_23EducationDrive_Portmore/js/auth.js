/* ==========================================================
   auth.js - login, session and page guarding
   Group members: d'Hejhan Moses-Latty - 2406829 - Lab Time 6-8
   Requires storage.js to be loaded first.
   ========================================================== */

// Where each role lands after login. Create these pages as you build them.
const ROLE_HOME = {
  admin: "admin.html",
  teacher: "teacher.html",
  viewer: "viewer.html"
};

// Check credentials against stored users. Returns the user or null.
function login(username, password) {
  const users = getData("users");
  return users.find(u => u.username === username && u.password === password) || null;
}

// sessionStorage clears when the tab closes, which suits a login session.
function startSession(user) {
  sessionStorage.setItem("session", JSON.stringify({ username: user.username, role: user.role }));
}

function getSession() {
  try { return JSON.parse(sessionStorage.getItem("session")); }
  catch { return null; }
}

function logout() {
  sessionStorage.removeItem("session");
  window.location.href = "login.html";
}

// Call at the top of every protected page, e.g. requireRole(["admin"]).
// Wrong or missing session -> back to login.
function requireRole(allowedRoles) {
  const s = getSession();
  if (!s || !allowedRoles.includes(s.role)) {
    window.location.href = "login.html";
  }
}

// Hook up the login form (only runs on login.html).
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault(); // stop the page reloading
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const user = login(username, password);
    const msg = document.getElementById("loginError");

    if (user) {
      startSession(user);
      window.location.href = ROLE_HOME[user.role];
    } else {
      msg.textContent = "Invalid username or password.";
    }
  });
}
