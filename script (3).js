const SAMPLE_STUDENTS = [
  { id: 1, name: "Asha", subject: "Computer Science", mark: 92 },
  { id: 2, name: "Ravi", subject: "Mathematics", mark: 84 },
  { id: 3, name: "Meena", subject: "English", mark: 76 },
  { id: 4, name: "Arun", subject: "Physics", mark: 68 }
];

const STORAGE_KEY = "javascriptExperimentLab.students";
let students = loadStudents();

const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const importFile = document.getElementById("importFile");

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? validateRecords(JSON.parse(saved)) : [...SAMPLE_STUDENTS];
  } catch {
    return [...SAMPLE_STUDENTS];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function getGrade(mark) {
  if (mark >= 90) return "A+";
  if (mark >= 80) return "A";
  if (mark >= 70) return "B";
  if (mark >= 60) return "C";
  if (mark >= 50) return "D";
  return "Needs practice";
}

function validateRecords(records) {
  if (!Array.isArray(records)) throw new Error("The JSON file must contain an array.");
  return records.map((record, index) => {
    if (!record || typeof record.name !== "string" ||
        typeof record.subject !== "string" ||
        !Number.isFinite(Number(record.mark)) ||
        Number(record.mark) < 0 || Number(record.mark) > 100) {
      throw new Error(`Invalid student record at item ${index + 1}.`);
    }
    return {
      id: Number.isInteger(Number(record.id)) ? Number(record.id) : Date.now() + index,
      name: record.name.trim().slice(0, 60),
      subject: record.subject.trim().slice(0, 60),
      mark: Number(record.mark)
    };
  }).filter(record => record.name && record.subject);
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(student =>
    student.name.toLowerCase().includes(query) ||
    student.subject.toLowerCase().includes(query)
  );

  studentTable.innerHTML = "";
  filtered.forEach(student => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    nameCell.textContent = student.name;
    const id = document.createElement("span");
    id.className = "student-id";
    id.textContent = `ID #${student.id}`;
    nameCell.appendChild(id);

    const subjectCell = document.createElement("td");
    subjectCell.textContent = student.subject;
    const markCell = document.createElement("td");
    markCell.className = "mark";
    markCell.textContent = student.mark;
    const gradeCell = document.createElement("td");
    const grade = document.createElement("span");
    grade.className = "grade";
    grade.textContent = getGrade(student.mark);
    gradeCell.appendChild(grade);
    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${student.name}`);
    deleteButton.addEventListener("click", () => deleteStudent(student.id));
    actionCell.appendChild(deleteButton);

    [nameCell, subjectCell, markCell, gradeCell, actionCell].forEach(cell => row.appendChild(cell));
    studentTable.appendChild(row);
  });

  document.getElementById("emptyState").hidden = filtered.length !== 0;
  document.getElementById("recordSummary").textContent =
    `Showing ${filtered.length} of ${students.length} records`;

  document.getElementById("totalCount").textContent = students.length;
  const average = students.length
    ? students.reduce((sum, student) => sum + student.mark, 0) / students.length
    : 0;
  document.getElementById("averageMark").textContent = average.toFixed(1);
  const highest = students.reduce((best, student) =>
    !best || student.mark > best.mark ? student : best, null);
  document.getElementById("highestMark").textContent = highest ? highest.mark : "—";
  document.getElementById("topStudent").textContent = highest ? highest.name : "No records yet";
}

function deleteStudent(id) {
  const student = students.find(item => item.id === id);
  students = students.filter(item => item.id !== id);
  saveStudents();
  render();
  if (student) showToast(`${student.name} was deleted.`);
}

studentForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("studentName").value.trim();
  const subject = document.getElementById("studentSubject").value.trim();
  const mark = Number(document.getElementById("studentMark").value);

  if (!name || !subject || !Number.isFinite(mark) || mark < 0 || mark > 100) {
    showToast("Enter a name, subject and mark from 0 to 100.");
    return;
  }
  students.push({ id: Date.now(), name, subject, mark });
  saveStudents();
  studentForm.reset();
  render();
  showToast("Student added successfully.");
});

searchInput.addEventListener("input", render);

document.getElementById("exportBtn").addEventListener("click", () => {
  const jsonText = JSON.stringify(students, null, 2);
  const blob = new Blob([jsonText], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-records.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast("JSON export downloaded.");
});

importFile.addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const records = validateRecords(JSON.parse(text));
    students = records;
    saveStudents();
    render();
    showToast(`${records.length} records imported.`);
  } catch (error) {
    showToast(error.message || "Could not read that JSON file.");
  } finally {
    importFile.value = "";
  }
});

document.getElementById("resetBtn").addEventListener("click", () => {
  students = SAMPLE_STUDENTS.map(student => ({ ...student }));
  saveStudents();
  searchInput.value = "";
  render();
  showToast("Sample records restored.");
});

render();
