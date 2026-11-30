// ==========================================
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// ==========================================
class Student {
    #name;
    #sub1;
    #sub2;
    #sub3;
    #attendance;

    constructor(name, sub1, sub2, sub3, attendance) {
        this.name = name;
        this.sub1 = sub1;
        this.sub2 = sub2;
        this.sub3 = sub3;
        this.attendance = attendance;
    }

    set name(value) {
        if (!value || value.trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب بشكل صحيح.");
        }
        this.#name = value.trim();
    }
    get name() {
        return this.#name;
    }

    #validateScore(value, fieldName) {
        if (value === "" || value === null || isNaN(value)) {
            throw new Error(`حقل (${fieldName}) لا يمكن أن يكون فارغاً.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`قيمة (${fieldName}) يجب أن تكون محصورة بين 0 و 100.`);
        }
        return num;
    }

    set sub1(value) { this.#sub1 = this.#validateScore(value, "المادة الأولى"); }
    get sub1() { return this.#sub1; }

    set sub2(value) { this.#sub2 = this.#validateScore(value, "المادة الثانية"); }
    get sub2() { return this.#sub2; }

    set sub3(value) { this.#sub3 = this.#validateScore(value, "المادة الثالثة"); }
    get sub3() { return this.#sub3; }

    set attendance(value) { this.#attendance = this.#validateScore(value, "نسبة الحضور"); }
    get attendance() { return this.#attendance; }

    getAverage() {
        return (this.#sub1 + this.#sub2 + this.#sub3) / 3;
    }

    toPlainObject() {
        return {
            name: this.#name,
            sub1: this.#sub1,
            sub2: this.#sub2,
            sub3: this.#sub3,
            attendance: this.#attendance
        };
    }
}

// ==========================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// ==========================================
const STORAGE_KEY = "gradeManagementStudents_v1";
const studentsList = [];

const nameInput = document.getElementById("studentName");
const sub1Input = document.getElementById("sub1");
const sub2Input = document.getElementById("sub2");
const sub3Input = document.getElementById("sub3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const clearStorageBtn = document.getElementById("clearStorageBtn");

const errorBox = document.getElementById("errorBox");
const errorText = document.getElementById("errorText");
const studentsListBox = document.getElementById("studentsListBox");
const studentsCountBadge = document.getElementById("studentsCountBadge");
const mercyReportBox = document.getElementById("mercyReportBox");

function saveStudentsToStorage() {
    const plainData = studentsList.map(student => student.toPlainObject());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plainData));
}

function loadStudentsFromStorage() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) return;

    try {
        const parsedArray = JSON.parse(savedData);
        if (!Array.isArray(parsedArray) || parsedArray.length === 0) return;

        parsedArray.forEach(item => {
            const restoredStudent = new Student(
                item.name,
                item.sub1,
                item.sub2,
                item.sub3,
                item.attendance
            );
            studentsList.push(restoredStudent);
        });

        renderStudentsList();
    } catch (err) {
        localStorage.removeItem(STORAGE_KEY);
    }
}

addStudentBtn.onclick = function () {
    errorBox.classList.add("d-none");
    errorBox.classList.remove("d-flex");
    errorText.textContent = "";

    try {
        const newStudent = new Student(
            nameInput.value,
            sub1Input.value,
            sub2Input.value,
            sub3Input.value,
            attendanceInput.value
        );

        studentsList.push(newStudent);
        saveStudentsToStorage();
        renderStudentsList();

        nameInput.value = "";
        sub1Input.value = "";
        sub2Input.value = "";
        sub3Input.value = "";
        attendanceInput.value = "";
        nameInput.focus();

    } catch (error) {
        errorText.textContent = error.message;
        errorBox.classList.remove("d-none");
        errorBox.classList.add("d-flex");
    }
};

if (clearStorageBtn) {
    clearStorageBtn.onclick = function () {
        studentsList.length = 0;
        localStorage.removeItem(STORAGE_KEY);

        errorBox.classList.add("d-none");
        errorBox.classList.remove("d-flex");
        errorText.textContent = "";

        renderStudentsList();

        mercyReportBox.innerHTML = `
            <div class="empty-state text-center py-4 text-muted">
                <i class="bi bi-clipboard-check fs-2 d-block mb-1 opacity-50"></i>
                <span class="small">اضغط على "تفعيل لجنة الرأفة" لإصدار التقرير</span>
            </div>
        `;
    };
}

function renderStudentsList() {
    studentsCountBadge.textContent = studentsList.length;
    studentsListBox.innerHTML = "";

    if (studentsList.length === 0) {
        studentsListBox.innerHTML = `
            <div class="empty-state text-center py-4 text-muted">
                <i class="bi bi-inbox fs-2 d-block mb-1 opacity-50"></i>
                <span class="small">لم يتم إضافة أي طالب حتى الآن</span>
            </div>
        `;
        return;
    }

    studentsList.forEach((student, index) => {
        const avg = student.getAverage().toFixed(2);
        let badgeColor = "bg-success";
        if (avg >= 40 && avg <= 49) badgeColor = "bg-warning text-dark";
        else if (avg < 40) badgeColor = "bg-danger";

        studentsListBox.innerHTML += `
            <div class="student-item p-2 px-3 mb-2 d-flex justify-content-between align-items-center">
                <div>
                    <div class="fw-bold text-dark">${index + 1}. ${student.name}</div>
                    <small class="text-muted"><i class="bi bi-calendar-check me-1"></i>الحضور: ${student.attendance}%</small>
                </div>
                <span class="badge ${badgeColor} rounded-pill px-3 py-2">
                    المتوسط: ${avg}
                </span>
            </div>
        `;
    });
}

// ==========================================
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// ==========================================
mercyBtn.onclick = function () {
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info border-0 rounded-3 mb-0 d-flex align-items-center">
                <i class="bi bi-info-circle-fill fs-5 me-2"></i>
                <span>لا يوجد طلاب متعثرون (بين 40 و 49) مستحقون للرأفة حالياً.</span>
            </div>
        `;
        return;
    }

    const updatedStudents = strugglingStudents.map(student => {
        return {
            name: student.name,
            oldAvg: student.getAverage(),
            newAvg: student.getAverage() + 5
        };
    });

    const totalNewAvg = updatedStudents.reduce((sum, item) => sum + item.newAvg, 0);
    const generalAverageAfterMercy = (totalNewAvg / updatedStudents.length).toFixed(2);

    const namesListHTML = updatedStudents
        .map(st => `
            <li class="mb-1 d-flex justify-content-between align-items-center">
                <span><i class="bi bi-check2-circle text-success me-1"></i> ${st.name}</span>
                <span class="badge bg-white text-dark border">
                    ${st.oldAvg.toFixed(1)} <i class="bi bi-arrow-left mx-1 text-success"></i> <strong class="text-success">${st.newAvg.toFixed(1)}</strong>
                </span>
            </li>
        `)
        .join("");

    mercyReportBox.innerHTML = `
        <div class="p-3 rounded-3" style="background-color: #ecfdf5; border: 1px solid #a7f3d0;">
            <div class="d-flex justify-content-between align-items-center border-bottom border-success-subtle pb-2 mb-2">
                <span class="fw-bold text-success"><i class="bi bi-award-fill me-1"></i> تم اعتماد الرأفة</span>
                <span class="badge bg-success">${updatedStudents.length} طلاب</span>
            </div>
            
            <p class="small fw-bold text-secondary mb-2">الطلاب المستفيدون (+5 درجات):</p>
            <ul class="list-unstyled mb-3 small">${namesListHTML}</ul>
            
            <div class="p-2 rounded-2 bg-white border border-success-subtle d-flex justify-content-between align-items-center">
                <span class="fw-bold small text-dark">المتوسط العام بعد التعديل:</span>
                <span class="badge bg-success fs-6">${generalAverageAfterMercy}</span>
            </div>
        </div>
    `;
};

loadStudentsFromStorage();
      
