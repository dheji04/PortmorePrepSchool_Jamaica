/* ==========================================================
   viewer.js - read-only records viewer with search and filters
   Group members: d'Hejhan Moses-Latty - 2406829 - Lab Time 6-8
   Requires storage.js and auth.js loaded first.
   This file only READS data (getData). It never calls saveData.
   ========================================================== */

requireRole(["viewer"]);

document.getElementById("welcome").textContent = "Logged in as " + getSession().username + " (viewer)";
document.getElementById("logoutBtn").addEventListener("click", logout);

const searchBox = document.getElementById("searchBox");
const formFilter = document.getElementById("formFilter");
const statusFilter = document.getElementById("statusFilter");

// Build the "form" dropdown from the unique forms that exist.
function buildFormOptions() {
  const forms = [...new Set(getData("students").map(s => s.form))].sort();
  formFilter.innerHTML = `<option value="">All forms</option>` + forms.map(f => `<option>${esc(f)}</option>`).join("");
}

// Combine the three controls: a student must match ALL of them to show.
function render() {
  const term = searchBox.value.trim().toLowerCase();
  const tuition = getData("tuition");

  const rows = getData("students").map(s => {
    const t = tuition.find(x => x.studentId === s.id) || { owed: 0, paid: 0 };
    return { s, status: tuitionStatus(t.owed, t.paid), avg: averageGrade(s.grades) };
  }).filter(r =>
    r.s.name.toLowerCase().includes(term) &&
    (formFilter.value === "" || r.s.form === formFilter.value) &&
    (statusFilter.value === "" || r.status === statusFilter.value)
  );

  document.getElementById("viewRows").innerHTML = rows.map(r => `
    <tr>
      <td>${esc(r.s.name)}</td>
      <td>${esc(r.s.form)}</td>
      <td>${esc(r.s.guardian)}</td>
      <td>${r.avg === null ? "-" : r.avg.toFixed(1)}</td>
      <td class="status-${r.status.toLowerCase()}">${r.status}</td>
    </tr>`).join("") || `<tr><td colspan="5">No matching records.</td></tr>`;

  document.getElementById("count").textContent = rows.length + " record(s) shown";
}

// "input" fires on every keystroke so results update as you type.
searchBox.addEventListener("input", render);
formFilter.addEventListener("change", render);
statusFilter.addEventListener("change", render);

buildFormOptions();
render();
