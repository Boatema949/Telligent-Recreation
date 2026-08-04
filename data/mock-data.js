// Centralized Mock Data for Telligent Recreation System
// All user data and system configuration stored here for easy replacement with backend data

const MockData = {
  // User Data - Replace with real backend data
  currentUser: {
    id: 'STU001',
    name: 'John Doe',
    email: 'john.doe@telligent.edu.gh',
    role: 'Administrator',
    department: 'IT Services',
    avatar: null
  },

  // System Configuration
  systemConfig: {
    institutionName: 'Telligent University College',
    version: '4.0',
    academicYear: '2025/2026',
    currentSemester: 'Second Semester',
    currency: 'GHS'
  },

  // Dashboard Statistics
  dashboardStats: {
    activeStudents: 2450,
    pendingRequests: 127,
    courses: 156,
    notifications: 8
  },

  // Navigation Configuration per Module
  navigation: {
    switchboard: [
      { icon: 'fa-graduation-cap', label: 'Academic Admin', href: '#academic' },
      { icon: 'fa-file-signature', label: 'Exams & Records', href: '#exams' },
      { icon: 'fa-people-roof', label: 'Student Services', href: '#student' },
      { icon: 'fa-money-check-dollar', label: 'Finance & Quality', href: '#finance' },
      { icon: 'fa-gears', label: 'IT & Administration', href: '#it' }
    ],
    academicDean: [
      { icon: 'fa-house', label: 'Home', href: 'academic-dean.html' },
      { icon: 'fa-magnifying-glass', label: 'Find Student', href: 'search-students.html' },
      { icon: 'fa-laptop-file', label: 'Applications', href: 'applications.html' },
      { icon: 'fa-chart-bar', label: 'Reports', href: 'reports.html' },
      { icon: 'fa-folder-open', label: 'Grades', href: '#' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    financeOffice: [
      { icon: 'fa-house', label: 'Home', href: 'finance-office.html' },
      { icon: 'fa-gears', label: 'Cashier Setup', href: '#' },
      { icon: 'fa-money-check-dollar', label: 'Student Billing', href: 'billing.html' },
      { icon: 'fa-list', label: 'Charge Items', href: 'charges.html' },
      { icon: 'fa-eye', label: 'Debtors Report', href: 'debtors-report.html' },
      { icon: 'fa-receipt', label: 'Payment Records', href: 'all-payment-records.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    examinationOffice: [
      { icon: 'fa-house', label: 'Home', href: 'examination-office.html' },
      { icon: 'fa-file-signature', label: 'Exam Types', href: 'exam-type.html' },
      { icon: 'fa-chair', label: 'Seat Numbering', href: 'exam-seat-numbering.html' },
      { icon: 'fa-id-card', label: 'Examination Permits', href: 'examination-permits.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    headAcademics: [
      { icon: 'fa-house', label: 'Home', href: 'head-academics.html' },
      { icon: 'fa-book', label: 'Programmes', href: 'programmes.html' },
      { icon: 'fa-certificate', label: 'Qualifications', href: 'qualifications.html' },
      { icon: 'fa-clipboard-list', label: 'Registrations', href: 'registrations.html' },
      { icon: 'fa-users', label: 'Classlist', href: 'classlist.html' },
      { icon: 'fa-calendar-days', label: 'Timetable', href: 'timetable.html' },
      { icon: 'fa-chart-bar', label: 'Reports', href: 'reports.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    icampusAdministrator: [
      { icon: 'fa-house', label: 'Home', href: 'icampus-administrator.html' },
      { icon: 'fa-building', label: 'Institution Setup', href: 'institution-setup.html' },
      { icon: 'fa-users', label: 'Users', href: 'users.html' },
      { icon: 'fa-comment-sms', label: 'SMS Settings', href: 'sms-settings.html' },
      { icon: 'fa-clipboard-list', label: 'Audit Logs', href: 'audit-logs.html' },
      { icon: 'fa-envelope', label: 'Messages', href: 'messages.html' },
      { icon: 'fa-database', label: 'Backup Database', href: 'backup-database.html' },
      { icon: 'fa-gear', label: 'Settings', href: 'settings.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    registry: [
      { icon: 'fa-house', label: 'Home', href: 'registry.html' },
      { icon: 'fa-folder-open', label: 'Academics & Admissions', href: 'registry-academics-admissions.html' },
      { icon: 'fa-user-graduate', label: 'Students', href: 'students.html' },
      { icon: 'fa-table-cells-large', label: 'Applications', href: 'applications.html' },
      { icon: 'fa-chart-bar', label: 'Reports', href: 'reports.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    studentAffairs: [
      { icon: 'fa-house', label: 'Home', href: 'student-affairs.html' },
      { icon: 'fa-hotel', label: 'Hostel Manager', href: 'hostel-manager.html' },
      { icon: 'fa-comment-dots', label: 'Complaints', href: 'complaints.html' },
      { icon: 'fa-chart-bar', label: 'Reports', href: 'reports.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    transcriptOfficer: [
      { icon: 'fa-house', label: 'Home', href: 'transcript-officer.html' },
      { icon: 'fa-file-invoice', label: 'Request Transcript', href: 'request-transcript.html' },
      { icon: 'fa-scroll', label: 'Degree Certificates', href: 'degree-certs.html' },
      { icon: 'fa-chart-bar', label: 'Reports', href: 'reports.html' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ],
    default: [
      { icon: 'fa-house', label: 'Home', href: '#' },
      { icon: 'fa-magnifying-glass', label: 'Search', href: '#' },
      { icon: 'fa-chart-bar', label: 'Reports', href: '#' },
      { icon: 'fa-toggle-on', label: 'Switchboard', href: 'switchboard.html' }
    ]
  },

  // Module Categories for Switchboard
  moduleCategories: {
    academic: {
      title: 'Academic Administration & Leadership',
      modules: [
        { name: 'Academic Dean', icon: 'fa-graduation-cap', href: 'academic-dean.html' },
        { name: 'Head (Academics)', icon: 'fa-users', href: 'head-academics.html' },
        { name: 'Department Head', icon: 'fa-user-tie', href: 'department-head.html' },
        { name: 'Faculty Members', icon: 'fa-chalkboard-user', href: 'faculty-members.html' },
        { name: 'Planning', icon: 'fa-lightbulb', href: 'planning.html' }
      ]
    },
    exams: {
      title: 'Examinations & Records',
      modules: [
        { name: 'Examination Office', icon: 'fa-file-signature', href: 'examination-office.html' },
        { name: 'Exams Office Assistant', icon: 'fa-paperclip', href: 'exams-office-assistant.html' },
        { name: 'Transcript Officer', icon: 'fa-file-invoice', href: 'transcript-officer.html' },
        { name: 'Registry', icon: 'fa-folder-closed', href: 'registry.html' },
        { name: 'Registry [Academics - Admissions]', icon: 'fa-folder-open', href: 'registry-academics-admissions.html' }
      ]
    },
    student: {
      title: 'Student Services & Operations',
      modules: [
        { name: 'Student Affairs', icon: 'fa-people-roof', href: 'student-affairs.html' },
        { name: 'Student Administrator', icon: 'fa-user-gear', href: 'student-administrator.html' },
        { name: 'Hostel Manager', icon: 'fa-hotel', href: 'hostel-manager.html' }
      ]
    },
    finance: {
      title: 'Finance, Compliance & Quality',
      modules: [
        { name: 'Finance Office', icon: 'fa-money-check-dollar', href: 'finance-office.html' },
        { name: 'Auditors', icon: 'fa-user-shield', href: 'auditors.html' },
        { name: 'Quality Assurance', icon: 'fa-box-archive', href: 'quality-assurance.html' }
      ]
    },
    it: {
      title: 'IT & System Administration',
      modules: [
        { name: 'iCampus Administrator', icon: 'fa-gears', href: 'icampus-administrator.html' },
        { name: 'Staff Administrator', icon: 'fa-sliders', href: 'staff-administrator.html' },
        { name: 'Staff', icon: 'fa-users-gear', href: 'staff.html' }
      ]
    }
  },

  // Sample Student Data
  students: [
    { id: '01120960D', name: 'Dalmeida Ishmael', programme: 'Computer Engineering', level: 300, balance: 1250.00, status: 'Owing' },
    { id: '01159672D', name: 'Baffour Samuel Awuah', programme: 'Electrical Engineering', level: 200, balance: 450.00, status: 'Part Paid' },
    { id: '01134567D', name: 'Akua Amoah', programme: 'Computer Science', level: 100, balance: 0.00, status: 'Paid' },
    { id: '01145678D', name: 'Kofi Boateng', programme: 'Information Technology', level: 400, balance: 800.00, status: 'Pending' }
  ],

  // Sample Payment Records
  payments: [
    { receiptNo: 'REC-001', student: 'Akua Amoah', date: '05-Jun-2026', amount: 800.00, status: 'Posted' },
    { receiptNo: 'REC-002', student: 'Kofi Boateng', date: '04-Jun-2026', amount: 500.00, status: 'Pending' },
    { receiptNo: 'REC-003', student: 'Dalmeida Ishmael', date: '03-Jun-2026', amount: 1200.00, status: 'Posted' }
  ],

  // Sample Charge Items
  charges: [
    { name: 'Tuition Fee', description: 'Standard tuition charge', accountCode: 'FEE-001', applyTo: 'All Students' },
    { name: 'Library Fee', description: 'Library access charge', accountCode: 'FEE-002', applyTo: 'All Students' },
    { name: 'Lab Fee', description: 'Laboratory equipment charge', accountCode: 'FEE-003', applyTo: 'Science Programmes' }
  ],

  // Notifications
  notifications: [
    { id: 1, title: 'New application received', message: 'Application from John Doe pending review', date: '2026-06-24', read: false },
    { id: 2, title: 'Payment received', message: 'GHS 800.00 received from Akua Amoah', date: '2026-06-24', read: false }
  ],

  // Programmes
  programmes: [
    { code: 'BSC-CENG', name: 'BSc Computer Engineering', duration: 4, department: 'Engineering' },
    { code: 'BSC-EENG', name: 'BSc Electrical Engineering', duration: 4, department: 'Engineering' },
    { code: 'BSC-CS', name: 'BSc Computer Science', duration: 4, department: 'Computing' },
    { code: 'BSC-IT', name: 'BSc Information Technology', duration: 4, department: 'Computing' }
  ],

  // Sessions
  sessions: [
    { code: '2025/2026', name: '2025/2026 Academic Year', current: true },
    { code: '2024/2025', name: '2024/2025 Academic Year', current: false }
  ],

  // Semesters
  semesters: [
    { code: 'FIRST', name: 'First Semester', current: false },
    { code: 'SECOND', name: 'Second Semester', current: true }
  ]
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MockData;
}
