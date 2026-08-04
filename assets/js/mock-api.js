// Mock API utility for static deployment
// Provides authentication, mock data loading, and download helpers.

const MockApi = (() => {
  const AUTH_KEY = 'icampus-mock-auth';
  const SELECTED_STUDENT_KEY = 'icampus-selected-student-id';
  let studentCache = null;
  let dashboardCache = null;

  const fallbackStudents = [
    { id: '01149347D', name: 'Ama Mensah', program: 'Computer Engineering', department: 'Engineering', campus: 'Main Campus', degree: 'BSc Engineering', status: 'Active', sex: 'Female', phone: '+233201234567', email: 'ama.mensah@example.edu' },
    { id: '01142950D', name: 'Kwesi Boateng', program: 'Electrical Engineering', department: 'Engineering', campus: 'Main Campus', degree: 'BSc Engineering', status: 'Active', sex: 'Male', phone: '+233201987654', email: 'kwesi.boateng@example.edu' },
    { id: '01138477D', name: 'Nadia Ali', program: 'Biomedical Engineering', department: 'Biomedical Engineering', campus: 'Main Campus', degree: 'BSc Engineering', status: 'Active', sex: 'Female', phone: '+233205555123', email: 'nadia.ali@example.edu' },
    { id: '01151230D', name: 'Samuel Owusu', program: 'Civil Engineering', department: 'Engineering', campus: 'Main Campus', degree: 'Diploma in Engineering', status: 'Inactive', sex: 'Male', phone: '+233205444321', email: 'samuel.owusu@example.edu' },
    { id: '01167232D', name: 'Esi Kwarteng', program: 'Mechanical Engineering', department: 'Engineering', campus: 'City Campus', degree: 'BSc Engineering', status: 'Active', sex: 'Female', phone: '+233205333210', email: 'esi.kwarteng@example.edu' }
  ];

  const fallbackDashboard = {
    welcomeMessage: 'Welcome to your switchboard',
    quickStats: [
      { label: 'Active Students', value: '1,968' },
      { label: 'Pending Requests', value: '24' },
      { label: 'Courses', value: '312' },
      { label: 'Notifications', value: '3' }
    ],
    recentActivity: [
      { title: 'New admission application submitted', time: '5 minutes ago' },
      { title: 'Exam seating updated', time: '1 hour ago' },
      { title: 'Fee payment report generated', time: 'Yesterday' }
    ]
  };

  const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));
  const STUDENTS_STORAGE_KEY = 'icampus-mock-students';

  const showToast = (message, type = 'success', duration = 2500) => {
    let toast = document.querySelector('.mock-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'mock-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = `mock-toast mock-toast-${type} show`;

    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, duration);
  };

  const getStoredUser = () => {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && parsed.username ? parsed : null;
    } catch (error) {
      return null;
    }
  };

  const mockLogin = async (username, password) => {
    await delay(250);
    if (!username || !password) {
      return Promise.reject(new Error('Username and password are required.'));
    }
    const user = { username, loggedAt: new Date().toISOString() };
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return Promise.resolve(user);
  };

  const mockCheckSession = async () => {
    await delay(100);
    return Promise.resolve(getStoredUser());
  };

  const mockLogout = async () => {
    localStorage.removeItem(AUTH_KEY);
    await delay(100);
    return Promise.resolve();
  };

  const fetchJson = async (path) => {
    if (!path) return [];
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Failed to load ${path}`);
    }
    return response.json();
  };

  const loadStudents = async () => {
    if (studentCache) return studentCache;
    // Try persisted students first
    try {
      const stored = localStorage.getItem(STUDENTS_STORAGE_KEY);
      if (stored) {
        studentCache = JSON.parse(stored);
        return studentCache;
      }
    } catch (err) {
      // ignore and continue to file/fallback
    }

    try {
      studentCache = await fetchJson('mock-data/students.json');
    } catch (error) {
      studentCache = fallbackStudents;
    }
    return studentCache;
  };

  const saveStudentEdits = async (student) => {
    if (!student || !student.id) return null;
    const students = await loadStudents();
    const idx = students.findIndex(s => String(s.id) === String(student.id));
    if (idx >= 0) {
      students[idx] = Object.assign({}, students[idx], student);
    } else {
      students.push(student);
    }
    studentCache = students;
    try {
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(studentCache));
    } catch (err) {
      // ignore storage errors
    }
    return student;
  };

  const storeSelectedStudent = async (studentId) => {
    if (!studentId) return null;
    localStorage.setItem(SELECTED_STUDENT_KEY, String(studentId));
    return studentId;
  };

  const getSelectedStudent = async () => {
    const studentId = localStorage.getItem(SELECTED_STUDENT_KEY);
    if (!studentId) return null;
    const students = await loadStudents();
    return students.find(student => String(student.id) === String(studentId)) || null;
  };

  const clearSelectedStudent = async () => {
    localStorage.removeItem(SELECTED_STUDENT_KEY);
    return null;
  };

  const loadDashboard = async () => {
    if (dashboardCache) return dashboardCache;
    try {
      dashboardCache = await fetchJson('mock-data/dashboard.json');
    } catch (error) {
      dashboardCache = fallbackDashboard;
    }
    return dashboardCache;
  };

  const searchStudents = async (query, filters = {}) => {
    const students = await loadStudents();
    const text = String(query || '').trim().toLowerCase();
    return students.filter(student => {
      const matchesQuery = text.length === 0 ||
        [student.id, student.name, student.program, student.campus, student.degree]
          .some(value => String(value || '').toLowerCase().includes(text));
      const matchesFilters = Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        return String(student[key] || '').toLowerCase() === String(value).toLowerCase();
      });
      return matchesQuery && matchesFilters;
    });
  };

  const downloadAsset = (filename) => {
    const url = `assets/downloads/${filename}`;
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    showToast('Generating report... Download started!', 'success');
  };

  return {
    showToast,
    mockLogin,
    mockCheckSession,
    mockLogout,
    loadStudents,
    storeSelectedStudent,
    getSelectedStudent,
    clearSelectedStudent,
    saveStudentEdits,
    searchStudents,
    loadDashboard,
    downloadAsset,
    getStoredUser,
  };
})();

if (typeof window !== 'undefined') {
  window.MockApi = window.MockApi || MockApi;
}
