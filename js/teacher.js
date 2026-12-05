/* ==========================================================
   teacher.js - teacher portal: batch grade entry + report card
   Group members: d'Hejhan Moses-Latty - 2406829 - Lab Time 6-8
   Requires storage.js and auth.js loaded first.
   ========================================================== */

// Teachers only (admins are not allowed on this page in this design).
requireRole(["teacher"]);

document.getElementById("welcome").textContent = "Logged in as " + getSession().username + " (teacher)";
document.getElementById("logoutBtn").addEventListener("click", logout);

const subjectSelect = document.getElementById("subjectSelect");
const studentSelect = document.getElementById("studentSelect");

// Fill the subject dropdown from stored subjects.
subjectSelect.innerHTML = getData("subjects").map(s => `<option>${esc(s)}</option>`).join("");

// ---------- Batch grade entry ----------
// One row per student, showing any grade already saved for the chosen subject.
function renderGradeEntry() {
  const subject = subjectSelect.value;
  const students = getData("students");
  document.getElementById("gradeEntryRows").innerHTML = students.map(s => {
    const current = s.grades && s.grades[subject] !== undefined ? s.grades[subject] : "";
    return `
      <tr>
        <td>${esc(s.name)}</td>
        <td>${esc(s.form)}</td>
        <td><input type="number" min="0" max="100" step="0.5" value="${current}"
                   data-student="${s.id}" aria-label="${esc(s.name)} ${esc(subject)} score"></td>
      </tr>`;
  }).join("") || `<tr><td colspan="3">No students yet. Ask the admin to add some.</td></tr>`;
}
subjectSelect.addEventListener("change", function () {
  document.getElementById("gradeMsg").textContent = "";
  renderGradeEntry();
});

// Save every score in one go. Blank inputs are skipped (not saved as 0).
document.getElementById("gradeForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const subject = subjectSelect.value;
  const students = getData("students");
  let saved = 0;

  document.querySelectorAll("#gradeEntryRows input").forEach(input => {
    if (input.value === "") return;
    const student = students.find(s => s.id === Number(input.dataset.student));
    if (!student.grades) student.grades = {};
    student.grades[subject] = Number(input.value);
    saved++;
  });

  saveData("students", students);
  const msg = document.getElementById("gradeMsg");
  msg.style.color = "var(--ok)";
  msg.textContent = saved + " grade(s) saved for " + subject + ".";
  renderStudentSelect();
  renderReport();
});

// ---------- Report card ----------
function renderStudentSelect() {
  const keep = studentSelect.value;
  studentSelect.innerHTML = getData("students").map(s => `<option value="${s.id}">${esc(s.name)} (${esc(s.form)})</option>`).join("");
  if (keep) studentSelect.value = keep;
}

function renderReport() {
  const box = document.getElementById("reportCard");
  const student = getData("students").find(s => s.id === Number(studentSelect.value));
  if (!student) { box.textContent = "Select a student."; return; }

  const rows = getData("subjects").map(sub => {
    const score = student.grades ? student.grades[sub] : undefined;
    return `<tr><td>${esc(sub)}</td><td>${score === undefined ? "-" : score}</td><td>${score === undefined ? "-" : gradeLetter(score)}</td></tr>`;
  }).join("");

  const avg = averageGrade(student.grades);
  box.innerHTML = `
    <h3>Portmore Preparatory School - Report Card</h3>
    <p><strong>Student:</strong> ${esc(student.name)} &nbsp; <strong>Form:</strong> ${esc(student.form)}<br>
       <strong>Guardian:</strong> ${esc(student.guardian)}</p>
    <table>
      <thead><tr><th>Subject</th><th>Score</th><th>Grade</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p><strong>Overall average:</strong> ${avg === null ? "No grades yet" : avg.toFixed(1) + " (" + gradeLetter(avg) + ")"}</p>`;
}
studentSelect.addEventListener("change", renderReport);
document.getElementById("printBtn").addEventListener("click", () => window.print());

renderGradeEntry();
renderStudentSelect();
renderReport();
