// ===== الكلاس مع التغليف (Private Fields + set) =====
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {
    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  // حارس الأمان: يتأكد إن القيمة رقم بين 0 و 100
  static #validate(value, label) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error(`حقل "${label}" فارغ، من فضلك أدخل قيمة.`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error(`حقل "${label}" يجب أن يكون رقماً.`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`حقل "${label}" يجب أن يكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error("اسم الطالب فارغ، من فضلك أدخل الاسم.");
    }
    this.#name = String(value).trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.#validate(value, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.#validate(value, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.#validate(value, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.#validate(value, "نسبة الحضور"); }

  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

// ===== سلة حفظ الطلاب =====
const studentsList = [];

// ===== الإمساك بعناصر الشاشة =====
const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

// منع حقن HTML من الاسم المكتوب
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

function renderStudents() {
  studentsBox.innerHTML = studentsList
    .map((s, i) => `
      <div class="student-item bg-light rounded p-2 mb-2">
        ${i + 1}. <strong>${escapeHTML(s.name)}</strong>
        <span class="text-muted">— المتوسط: ${s.average.toFixed(2)} | الحضور: ${s.attendance}%</span>
      </div>`)
    .join("");
}

// ===== زر إضافة طالب =====
addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    clearError();
    renderStudents();

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
  } catch (error) {
    showError(error.message);
  }
};

// ===== زر لجنة الرأفة =====
mercyBtn.onclick = function () {
  // Filter: المتوسط بين 40 و 49 (وأقل من 50 لتشمل مثل 49.67)
  const struggling = studentsList.filter(s => s.average >= 40 && s.average < 50);

  // Map: إضافة 5 درجات رأفة لمتوسط كل طالب
  const adjusted = struggling.map(s => ({
    name: s.name,
    newAverage: s.average + 5
  }));

  // Reduce: مجموع المتوسطات الجديدة ثم القسمة على العدد (مع منع القسمة على صفر)
  const total = adjusted.reduce((sum, s) => sum + s.newAverage, 0);
  const overallAverage = adjusted.length > 0 ? total / adjusted.length : 0;

  if (adjusted.length === 0) {
    reportBox.innerHTML = `
      <div class="alert alert-info mb-0">لا يوجد طلاب متعثرون (متوسطهم بين 40 و 49).</div>`;
    return;
  }

  reportBox.innerHTML = `
    <div class="report-item bg-light rounded p-3">
      <p class="mb-2">عدد الطلاب المتعثرين: <strong>${adjusted.length}</strong></p>
      <p class="mb-1">الأسماء:</p>
      <ul>
        ${adjusted.map(s => `<li>${escapeHTML(s.name)} — المتوسط بعد الرأفة: ${s.newAverage.toFixed(2)}</li>`).join("")}
      </ul>
      <p class="mb-0">المتوسط العام بعد الرأفة: <strong>${overallAverage.toFixed(2)}</strong></p>
    </div>`;
};