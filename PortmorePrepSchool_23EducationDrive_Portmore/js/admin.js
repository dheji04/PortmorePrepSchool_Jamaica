/* ==========================================================
   admin.js - admin dashboard: student CRUD, grades view, tuition ledger
   Group members: d'Hejhan Moses-Latty - 2406829 - Lab Time 6-8
   Requires storage.js and auth.js loaded first.
   ========================================================== */

// 1) Guard: only admins may stay on this page.
requireRole(["admin"]);

document.getElementById("welcome").textContent = "Logged in as " + getSession().username + " (admin)";
document.getElementById("logoutBtn").addEventListener("click", logout);

const form = document.getElementById("studentForm");
const msg = document.getElementById("studentMsg");

// ---------- Render everything from localStorage ----------
function renderAll() {
  renderStudents();
  renderGrades();
  renderTuition();
}

// READ: list students with Edit / Delete buttons.
function renderStudents() {
  const students = getData("students");
  const tbody = document.getElementById("studentRows");
  tbody.innerHTML = students.map(s => `
    <tr>
      <td>${s.id}</td>
      <td>${esc(s.name)}</td>
      <td>${esc(s.form)}</td>
      <td>${esc(s.guardian)}</td>
      <td>
        <button type="button" data-action="edit" data-id="${s.id}">Edit</button>
        <button type="button" data-action="delete" data-id="${s.id}">Delete</button>
      </td>
    </tr>`).join("") || `<tr><td colspan="5">No students yet.</td></tr>`;
}

// Event delegation: one listener on the table body handles all Edit/Delete clicks.
document.getElementById("studentRows").addEventListener("click", function (e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "edit") startEdit(id);
  if (btn.dataset.action === "delete") deleteStudent(id);
});

// CREATE + UPDATE share one form: hidden #studentId decides which.
form.addEventListener("submit", function (e) {
  e.preventDefault();
  const students = getData("students");
  const tuition = getData("tuition");
  const idValue = document.getElementById("studentId").value;
  const data = {
    name: document.getElementById("sName").value.trim(),
    form: document.getElementById("sForm").value.trim(),
    guardian: document.getElementById("sGuardian").value.trim()
  };
  const owed = Number(document.getElementById("sOwed").value);

  if (idValue) {
    // UPDATE existing student
    const s = students.find(x => x.id === Number(idValue));
    Object.assign(s, data);
    const t = tuition.find(x => x.studentId === s.id);
    if (t) t.owed = owed; else tuition.push({ studentId: s.id, owed, paid: 0 });
    msg.textContent = "Student updated.";
  } else {
    // CREATE new student plus an empty tuition record
    const id = nextStudentId(students);
    students.push({ id, ...data, grades: {} });
    tuition.push({ studentId: id, owed, paid: 0 });
    msg.textContent = "Student added.";
  }
  saveData("students", students);
  saveData("tuition", tuition);
  resetForm();
  renderAll();
});

function startEdit(id) {
  const s = getData("students").find(x => x.id === id);
  const t = getData("tuition").find(x => x.studentId === id);
  document.getElementById("studentId").value = s.id;
  document.getElementById("sName").value = s.name;
  document.getElementById("sForm").value = s.form;
  document.getElementById("sGuardian").value = s.guardian;
  document.getElementById("sOwed").value = t ? t.owed : 0;
  document.getElementById("saveBtn").textContent = "Save changes";
  document.getElementById("cancelBtn").hidden = false;
  form.scrollIntoView({ behavior: "smooth" });
}

// DELETE: remove the student and their tuition record.
function deleteStudent(id) {
  if (!confirm("Delete this student and their tuition record?")) return;
  saveData("students", getData("students").filter(s => s.id !== id));
  saveData("tuition", getData("tuition").filter(t => t.studentId !== id));
  msg.textContent = "Student deleted.";
  renderAll();
}

function resetForm() {
  form.reset();
  document.getElementById("studentId").value = "";
  document.getElementById("sOwed").value = 50000;
  document.getElementById("saveBtn").textContent = "Add student";
  document.getElementById("cancelBtn").hidden = true;
}
document.getElementById("cancelBtn").addEventListener("click", function () {
  resetForm();
  msg.textContent = "";
});

// ---------- Grades overview (read-only for admin; teachers enter grades) ----------
function renderGrades() {
  const subjects = getData("subjects");
  const students = getData("students");
  document.getElementById("gradeHead").innerHTML =
    "<tr><th>Student</th>" + subjects.map(s => `<th>${esc(s)}</th>`).join("") + "<th>Average</th></tr>";

  document.getElementById("gradeRows").innerHTML = students.map(st => {
    const cells = subjects.map(sub => `<td>${st.grades && st.grades[sub] !== undefined ? esc(String(st.grades[sub])) : "-"}</td>`).join("");
    const avg = averageGrade(st.grades);
    return `<tr><td>${esc(st.name)}</td>${cells}<td>${avg === null ? "-" : avg.toFixed(1)}</td></tr>`;
  }).join("");
}

// ---------- Tuition ledger ----------
function renderTuition() {
  const students = getData("students");
  const tuition = getData("tuition");
  document.getElementById("tuitionRows").innerHTML = students.map(st => {
    const t = tuition.find(x => x.studentId === st.id) || { owed: 0, paid: 0 };
    const status = tuitionStatus(t.owed, t.paid);
    return `
      <tr>
        <td>${esc(st.name)}</td>
        <td>${t.owed.toLocaleString()}</td>
        <td>${t.paid.toLocaleString()}</td>
        <td>${Math.max(t.owed - t.paid, 0).toLocaleString()}</td>
        <td class="status-${status.toLowerCase()}">${status}</td>
        <td>
          <input type="number" min="0" value="${t.paid}" aria-label="Amount paid for ${esc(st.name)}" data-pay="${st.id}">
          <button type="button" data-save-pay="${st.id}">Save</button>
        </td>
      </tr>`;
  }).join("");
}

document.getElementById("tuitionRows").addEventListener("click", function (e) {
  const btn = e.target.closest("button[data-save-pay]");
  if (!btn) return;
  const id = Number(btn.dataset.savePay);
  const input = document.querySelector(`input[data-pay="${id}"]`);
  const paid = Number(input.value);
  if (isNaN(paid) || paid < 0) return;
  const tuition = getData("tuition");
  const t = tuition.find(x => x.studentId === id);
  if (t) t.paid = paid; else tuition.push({ studentId: id, owed: 0, paid });
  saveData("tuition", tuition);
  renderTuition();
});

renderAll();
