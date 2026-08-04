const STORAGE_KEY = 'icampus-mock-students';
const SELECTED_KEY = 'icampus-selected-student-id';

const FALLBACK_STUDENTS = [
  { id: '01149347D', name: 'Ama Mensah', program: 'Computer Engineering', department: 'Engineering', campus: 'Main Campus', degree: 'BSc Engineering', status: 'Active', sex: 'Female', phone: '+233201234567', email: 'ama.mensah@example.edu' },
  { id: '01142950D', name: 'Kwesi Boateng', program: 'Electrical Engineering', department: 'Engineering', campus: 'Main Campus', degree: 'BSc Engineering', status: 'Active', sex: 'Male', phone: '+233201987654', email: 'kwesi.boateng@example.edu' },
];

/**
 * @returns {import('../../domain/ports/StudentRepositoryPort.js').StudentRepositoryPort}
 */
export function createMockStudentRepository() {
  /** @type {import('../../domain/entities/Student.js').Student[]|null} */
  let cache = null;

  const load = async () => {
    if (cache) return cache;

    if (window.MockApi && typeof window.MockApi.loadStudents === 'function') {
      cache = await window.MockApi.loadStudents();
      return cache;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        cache = JSON.parse(stored);
        return cache;
      }
    } catch {
      // continue
    }

    try {
      const response = await fetch('mock-data/students.json', { cache: 'no-store' });
      if (response.ok) {
        cache = await response.json();
        return cache;
      }
    } catch {
      // continue
    }

    cache = FALLBACK_STUDENTS;
    return cache;
  };

  /** @param {import('../../domain/entities/Student.js').Student[]} students */
  const persist = (students) => {
    cache = students;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // ignore storage errors
    }
  };

  return {
    findAll: load,

    async search({ query = '', status, sex, department, degree, program, campus }) {
      const students = await load();
      const text = query.trim().toLowerCase();

      return students.filter((student) => {
        const matchesText =
          text.length === 0 ||
          [student.id, student.name, student.program, student.campus, student.degree].some((value) =>
            String(value || '').toLowerCase().includes(text)
          );

        const matchesField = (key, value) => {
          if (!value) return true;
          return String(student[key] || '').toLowerCase() === String(value).toLowerCase();
        };

        return (
          matchesText &&
          matchesField('status', status) &&
          matchesField('sex', sex) &&
          matchesField('department', department) &&
          matchesField('degree', degree) &&
          matchesField('program', program) &&
          matchesField('campus', campus)
        );
      });
    },

    async findById(id) {
      const students = await load();
      return students.find((student) => String(student.id) === String(id)) || null;
    },

    async save(student) {
      if (window.MockApi && typeof window.MockApi.saveStudentEdits === 'function') {
        const saved = await window.MockApi.saveStudentEdits(student);
        cache = null;
        return saved || student;
      }

      const students = await load();
      const index = students.findIndex((item) => String(item.id) === String(student.id));
      if (index >= 0) {
        students[index] = { ...students[index], ...student };
      } else {
        students.push(student);
      }
      persist(students);
      return student;
    },

    async setSelectedId(id) {
      if (window.MockApi && typeof window.MockApi.storeSelectedStudent === 'function') {
        await window.MockApi.storeSelectedStudent(id);
        return;
      }
      localStorage.setItem(SELECTED_KEY, String(id));
    },

    async getSelected() {
      if (window.MockApi && typeof window.MockApi.getSelectedStudent === 'function') {
        return window.MockApi.getSelectedStudent();
      }

      const id = localStorage.getItem(SELECTED_KEY);
      return id ? this.findById(id) : null;
    },

    async clearSelected() {
      if (window.MockApi && typeof window.MockApi.clearSelectedStudent === 'function') {
        await window.MockApi.clearSelectedStudent();
        return;
      }
      localStorage.removeItem(SELECTED_KEY);
    },
  };
}
