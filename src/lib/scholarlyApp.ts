// Scholarly AI - Core Data Logic Module

// Default Data Definitions
const DEFAULT_ADMINS = {
  adminCode: 'admin',
  maxAdmins: 20,
  adminIds: [
    "ADM001", "ADM002", "ADM003", "ADM004", "ADM005",
    "ADM006", "ADM007", "ADM008", "ADM009", "ADM010",
    "ADM011", "ADM012", "ADM013", "ADM014", "ADM015",
    "ADM016", "ADM017", "ADM018", "ADM019", "ADM020"
  ]
};

const DEFAULT_STUDENTS = {
  students: [
    {
      id: "SALOM2010",
      ism: "Sunnatillo",
      familya: "Quddusov",
      otasining_ismi: "Habibullo",
      yosh: 16,
      guruh: "CS-21-01",
      kurs: 3,
      semestr: 5,
      sinif: "A",
      fakultet: "Dasturiy muhandislik",
      mutaxassislik: "Kompyuter fanlari va AI",
      gpa: 3.8,
      davomat: 94,
      telefon: "+998901234567",
      email: "asadbek.k@kiut.uz",
      manzil: "Toshkent sh., Yunusobod tumani"
    },
    {
      id: "STU002",
      ism: "Azizbek",
      familya: "Rahmonov",
      otasining_ismi: "Rahmon",
      yosh: 21,
      guruh: "CS-21-01",
      kurs: 3,
      semestr: 5,
      sinif: "A",
      fakultet: "Dasturiy muhandislik",
      mutaxassislik: "Kompyuter fanlari va AI",
      gpa: 3.6,
      davomat: 88,
      telefon: "+998901234568",
      email: "azizbek.r@kiut.uz",
      manzil: "Toshkent sh., Chilonzor tumani"
    },
    {
      id: "STU003",
      ism: "Dilnoza",
      familya: "Tursunova",
      otasining_ismi: "Tursun",
      yosh: 19,
      guruh: "CS-21-01",
      kurs: 3,
      semestr: 5,
      sinif: "A",
      fakultet: "Dasturiy muhandislik",
      mutaxassislik: "Kompyuter fanlari va AI",
      gpa: 4.0,
      davomat: 98,
      telefon: "+998901234569",
      email: "dilnoza.t@kiut.uz",
      manzil: "Toshkent sh., Mirzo Ulug'bek tumani"
    },
    {
      id: "STU004",
      ism: "Javohir",
      familya: "Mirzayev",
      otasining_ismi: "Mirzo",
      yosh: 20,
      guruh: "CS-21-02",
      kurs: 3,
      semestr: 5,
      sinif: "B",
      fakultet: "Dasturiy muhandislik",
      mutaxassislik: "Kompyuter fanlari va AI",
      gpa: 3.4,
      davomat: 91,
      telefon: "+998901234570",
      email: "javohir.m@kiut.uz",
      manzil: "Toshkent sh., Sergeli tumani"
    },
    {
      id: "STU005",
      ism: "Madina",
      familya: "Yusupova",
      otasining_ismi: "Yusup",
      yosh: 20,
      guruh: "CS-21-02",
      kurs: 3,
      semestr: 5,
      sinif: "B",
      fakultet: "Dasturiy muhandislik",
      mutaxassislik: "Kompyuter fanlari va AI",
      gpa: 3.9,
      davomat: 96,
      telefon: "+998901234571",
      email: "madina.y@kiut.uz",
      manzil: "Toshkent sh., Yakkasaroy tumani"
    }
  ],
  groups: ["CS-21-01", "CS-21-02", "IT-22-01"]
};

// Storage Keys matching js/app.js
const KEYS = {
  students: 'scholarly_students',
  attendance: 'scholarly_attendance',
  adminKnowledge: 'scholarly_admin_knowledge',
  adminProfiles: 'scholarly_admin_profiles',
  currentAdmin: 'scholarly_current_admin',
  news: 'scholarly_news',
  tests: 'scholarly_tests',
  testResults: 'scholarly_test_results',
  testIds: 'scholarly_test_ids',
  studentPasswords: 'scholarly_student_passwords',
  adminConfig: 'scholarly_admin_config',
  examGroups: 'scholarly_exam_groups',
};

// Client Safe Local Storage Helpers
function isClient() {
  return typeof window !== 'undefined';
}

function getLocal(key: string, fallback: any = null) {
  if (!isClient()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setLocal(key: string, value: any) {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Error saving to localStorage', err);
  }
}

// Initializer
export function init() {
  if (!isClient()) return;

  // Load default admins if not present
  if (!localStorage.getItem(KEYS.adminConfig)) {
    setLocal(KEYS.adminConfig, DEFAULT_ADMINS);
  }

  // Load default students if not present
  if (!localStorage.getItem(KEYS.students)) {
    setLocal(KEYS.students, DEFAULT_STUDENTS);
  }

  // Load initial empty states if not present
  if (!localStorage.getItem(KEYS.attendance)) setLocal(KEYS.attendance, {});
  if (!localStorage.getItem(KEYS.news)) {
    setLocal(KEYS.news, [
      {
        id: 'news_1',
        title: 'Platforma ishga tushirildi',
        content: 'Scholarly AI raqamli ta\'lim platformasi muvaffaqiyatli ishga tushdi.',
        author: 'Tizim',
        date: new Date().toISOString()
      }
    ]);
  }
  if (!localStorage.getItem(KEYS.tests)) setLocal(KEYS.tests, []);
  if (!localStorage.getItem(KEYS.testResults)) setLocal(KEYS.testResults, []);
  if (!localStorage.getItem(KEYS.examGroups)) setLocal(KEYS.examGroups, []);
}

// Students Logic
export function getStudents() {
  return getLocal(KEYS.students, DEFAULT_STUDENTS).students || [];
}

export function saveStudents(studentsList: any[]) {
  const data = getLocal(KEYS.students, DEFAULT_STUDENTS);
  data.students = studentsList;
  setLocal(KEYS.students, data);
}

export function getGroups() {
  return getLocal(KEYS.students, DEFAULT_STUDENTS).groups || [];
}

export function saveGroups(groupsList: any[]) {
  const data = getLocal(KEYS.students, DEFAULT_STUDENTS);
  data.groups = groupsList;
  setLocal(KEYS.students, data);
}

export function addStudent(student: any) {
  const list = getStudents();
  list.push(student);
  saveStudents(list);

  // Auto add group if not present
  if (student.guruh) {
    const groups = getGroups();
    if (!groups.includes(student.guruh)) {
      groups.push(student.guruh);
      saveGroups(groups);
    }
  }
}

export function updateStudent(id: string, updatedFields: any) {
  const list = getStudents();
  const index = list.findIndex((s: any) => s.id === id);
  if (index !== -1) {
    list[index] = { ...list[index], ...updatedFields };
    saveStudents(list);
  }
}

export function findStudent(id: string) {
  return getStudents().find((s: any) => s.id === id);
}

export function getStudentsByGroup(group: string) {
  return getStudents().filter((s: any) => s.guruh === group);
}

export function findStudentByNameFamilyaId(ism: string, familya: string, id: string) {
  const norm = (s: string) => (s || '').toString().trim().toLowerCase();
  return getStudents().find(
    (s: any) =>
      norm(s.ism) === norm(ism) &&
      norm(s.familya) === norm(familya) &&
      s.id.toUpperCase() === id.toUpperCase()
  ) || null;
}

// Admins Logic
export function validateAdminCredentials(id: string) {
  const config = getLocal(KEYS.adminConfig, DEFAULT_ADMINS);
  if (!config.adminIds.includes(id)) {
    return { ok: false, msg: "Tizimda bunday Admin ID mavjud emas" };
  }
  return { ok: true };
}

export function getAllAdminProfiles() {
  return getLocal(KEYS.adminProfiles, {});
}

export function getAdminProfile(id: string) {
  return getAllAdminProfiles()[id] || null;
}

export function saveAdminProfile(id: string, profile: any) {
  const profiles = getAllAdminProfiles();
  profiles[id] = { ...profile, adminId: id };
  setLocal(KEYS.adminProfiles, profiles);
}

export function loginAdmin(id: string, profile: any = null) {
  if (profile) {
    saveAdminProfile(id, profile);
  }
  setLocal(KEYS.currentAdmin, id);
  if (isClient()) {
    localStorage.setItem('user_role', 'admin');
  }
}

export function logoutAdmin() {
  if (isClient()) {
    localStorage.removeItem(KEYS.currentAdmin);
    localStorage.removeItem('user_role');
  }
}

export function getCurrentAdmin() {
  const id = getLocal(KEYS.currentAdmin);
  return id ? getAdminProfile(id) : null;
}

export function isAdminLoggedIn() {
  if (!isClient()) return false;
  return localStorage.getItem('user_role') === 'admin' && !!localStorage.getItem(KEYS.currentAdmin);
}

// Attendance Logic
export function getAttendance() {
  return getLocal(KEYS.attendance, {});
}

export function saveAttendance(date: string, records: any) {
  const attendance = getAttendance();
  attendance[date] = records;
  setLocal(KEYS.attendance, attendance);
}

export function getAttendanceHistory(studentId: string) {
  const attendance = getAttendance();
  const dates = Object.keys(attendance);
  let total = 0;
  let present = 0;

  dates.forEach((d) => {
    if (attendance[d][studentId] !== undefined) {
      total++;
      if (attendance[d][studentId] === true || attendance[d][studentId] === 'present') {
        present++;
      }
    }
  });

  return {
    total,
    present,
    percentage: total > 0 ? Math.round((present / total) * 100) : 100
  };
}

// Exams Logic (Imtihon guruhlari)
export function getExamGroups() {
  return getLocal(KEYS.examGroups, []);
}

export function saveExamGroups(list: any[]) {
  setLocal(KEYS.examGroups, list);
}

export function saveExamGroup(group: any) {
  const list = getExamGroups();
  const idx = list.findIndex((g: any) => g.id === group.id);
  if (idx !== -1) {
    list[idx] = group;
  } else {
    list.push(group);
  }
  saveExamGroups(list);
}

export function deleteExamGroup(id: string) {
  const list = getExamGroups().filter((g: any) => g.id !== id);
  saveExamGroups(list);
}

export function getExamGroupById(id: string) {
  return getExamGroups().find((g: any) => g.id === id);
}

export function addStudentToExamGroup(groupId: string, studentId: string) {
  const group = getExamGroupById(groupId);
  if (group) {
    if (!group.students) group.students = [];
    if (!group.students.includes(studentId)) {
      group.students.push(studentId);
      saveExamGroup(group);
    }
  }
}

export function removeStudentFromExamGroup(groupId: string, studentId: string) {
  const group = getExamGroupById(groupId);
  if (group && group.students) {
    group.students = group.students.filter((id: string) => id !== studentId);
    saveExamGroup(group);
  }
}

export function setStudentScore(groupId: string, studentId: string, subject: string, score: number) {
  const group = getExamGroupById(groupId);
  if (group) {
    if (!group.scores) group.scores = {};
    if (!group.scores[studentId]) group.scores[studentId] = {};
    group.scores[studentId][subject] = score;
    saveExamGroup(group);
  }
}

export function getStudentScores(groupId: string, studentId: string) {
  const group = getExamGroupById(groupId);
  if (!group || !group.scores || !group.scores[studentId]) return {};
  return group.scores[studentId];
}

// Tests Logic
export function getTests() {
  return getLocal(KEYS.tests, []);
}

export function saveTest(test: any) {
  const list = getTests();
  list.push(test);
  setLocal(KEYS.tests, list);
}

export function updateTest(id: string, updatedTest: any) {
  const list = getTests();
  const idx = list.findIndex((t: any) => t.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updatedTest };
    setLocal(KEYS.tests, list);
  }
}

export function deleteTest(id: string) {
  const list = getTests().filter((t: any) => t.id !== id);
  setLocal(KEYS.tests, list);
}

export function getTestById(id: string) {
  return getTests().find((t: any) => t.id === id);
}

// Test Results Logic
export function getTestResults() {
  return getLocal(KEYS.testResults, []);
}

export function saveTestResult(result: any) {
  const list = getTestResults();
  list.push({
    ...result,
    date: new Date().toISOString()
  });
  setLocal(KEYS.testResults, list);
}

export function getStudentTestResults(studentId: string) {
  return getTestResults().filter((r: any) => r.studentId === studentId);
}

export function getAllTestResults() {
  return getTestResults();
}

export function clearTestResults() {
  setLocal(KEYS.testResults, []);
}

// News Logic
export function getNews() {
  return getLocal(KEYS.news, []);
}

export function addNews(newsItem: any) {
  const list = getNews();
  list.unshift({
    id: 'news_' + Date.now(),
    date: new Date().toISOString(),
    ...newsItem
  });
  setLocal(KEYS.news, list);
}

export function deleteNews(id: string) {
  const list = getNews().filter((n: any) => n.id !== id);
  setLocal(KEYS.news, list);
}

// Knowledge Base Logic
export function getAdminKnowledge() {
  return getLocal(KEYS.adminKnowledge, []);
}

export function addAdminKnowledge(item: any) {
  const list = getAdminKnowledge();
  list.push({
    id: 'k_' + Date.now(),
    ...item
  });
  setLocal(KEYS.adminKnowledge, list);
}

export function deleteAdminKnowledge(id: string) {
  const list = getAdminKnowledge().filter((k: any) => k.id !== id);
  setLocal(KEYS.adminKnowledge, list);
}

// Helper Date Utilities
export function todayDate() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(dateString: string) {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleString('uz-UZ', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
