/* ==========================================================
   storage.js - data layer (localStorage + JSON)
   Group members: d'Hejhan Moses-Latty - 2406829 - Lab Time 6-8
   Every page that needs data loads this file first.
   ========================================================== */

// Read a value from localStorage and turn the JSON text back into JS data.
// Returns `fallback` if the key doesn't exist or the JSON is broken.
function getData(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn("Could not read", key, err);
    return fallback;
  }
}

// Turn JS data into JSON text and store it.
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Seed default data the first time the site loads, so login works immediately.
// TODO (yours): add more students, subjects and tuition records.
function seedData() {
  if (getData("users", null) === null) {
    saveData("users", [
      { username: "admin",     password: "Admin123",   role: "admin" },
      { username: "teacher01", password: "Teacher123", role: "teacher" },
      { username: "viewer01",  password: "Viewer123",  role: "viewer" }
    ]);
  }
  if (getData("students", null) === null) {
    saveData("students", [
      { id: 1, name: "Sample Student", form: "10A", guardian: "Parent Name", grades: {} }
    ]);
  }
  if (getData("subjects", null) === null) {
    saveData("subjects", ["Mathematics", "English Language", "Science", "Social Studies", "Information Technology", "Spanish"]);
  }
  if (getData("tuition", null) === null) {
    saveData("tuition", [{ studentId: 1, owed: 50000, paid: 20000 }]);
  }
}

// Paid / Pending / Outstanding from amounts (used by the admin ledger later).
function tuitionStatus(owed, paid) {
  if (paid >= owed) return "Paid";
  if (paid > 0) return "Pending";
  return "Outstanding";
}

// ---------- Small shared helpers used by admin / teacher / viewer pages ----------

// Escape text before putting it in innerHTML so typed names can't inject HTML/JS.
function esc(text) {
  const d = document.createElement("div");
  d.textContent = text;
  return d.innerHTML;
}

// Average of a grades object like { Mathematics: 80, Spanish: 70 }.
// Returns null if there are no grades yet.
function averageGrade(grades) {
  const vals = Object.values(grades || {}).map(Number).filter(v => !isNaN(v));
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

// Next unused student id (max + 1).
function nextStudentId(students) {
  return students.reduce((m, s) => Math.max(m, s.id), 0) + 1;
}

// Letter grade used on report cards.
function gradeLetter(score) {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

seedData();
