import { initPage, createMockStudentRepository } from '../../bootstrap/initPage.js';

const SEARCH_PAGE = 'Search Students.html';
const repo = createMockStudentRepository();

/** @param {string} message @param {'success'|'error'|'warning'} [type] */
function notify(message, type = 'success') {
  if (window.MockApi && typeof window.MockApi.showToast === 'function') {
    window.MockApi.showToast(message, type);
    return;
  }
  if (typeof window.showFeedback === 'function') {
    window.showFeedback('studentDetailsPanel', message, type, 2500);
  }
}

/** @param {import('../../domain/entities/Student.js').Student|null} student */
function showStudentDetails(student) {
  const panel = document.getElementById('studentDetailsPanel');
  if (!student || !panel) return;

  const fields = {
    detailStudentName: student.name || '',
    detailProgram: student.program || '',
    detailDegree: student.degree || '',
    detailSex: student.sex || '',
    detailPhone: student.phone || '',
    detailEmail: student.email || '',
    detailDepartment: student.department || '',
    detailCampus: student.campus || '',
    detailStatus: student.status || '',
    studentIdInput: student.id || '',
  };

  Object.entries(fields).forEach(([id, value]) => {
    const input = document.getElementById(id);
    if (input) input.value = value;
  });

  const programFilterSelect = document.getElementById('programFilterSelect');
  if (programFilterSelect && student.program) {
    const optionExists = Array.from(programFilterSelect.options).some(
      (opt) => opt.value === student.program
    );
    if (!optionExists) {
      const option = document.createElement('option');
      option.textContent = student.program;
      option.value = student.program;
      programFilterSelect.appendChild(option);
    }
    programFilterSelect.value = student.program;
  }

  panel.classList.remove('hidden');
  panel.dataset.empty = 'false';
}

function showEmptySelection() {
  const panel = document.getElementById('studentDetailsPanel');
  if (!panel) return;
  panel.classList.remove('hidden');
  panel.dataset.empty = 'true';
  panel.innerHTML =
    '<div class="text-sm text-gray-500">No student selected. Please search and select a student from the Search Students page.</div>';
}

/** @param {boolean} enabled */
function setEditMode(enabled) {
  document.querySelectorAll('.detail-input').forEach((input) => {
    input.disabled = !enabled;
  });
  document.getElementById('saveBtn')?.classList.toggle('hidden', !enabled);
  document.getElementById('editBtn')?.classList.toggle('hidden', enabled);
}

function readStudentFromForm() {
  return {
    id: document.getElementById('studentIdInput')?.value || '',
    name: document.getElementById('detailStudentName')?.value || '',
    program: document.getElementById('detailProgram')?.value || '',
    degree: document.getElementById('detailDegree')?.value || '',
    sex: document.getElementById('detailSex')?.value || '',
    phone: document.getElementById('detailPhone')?.value || '',
    email: document.getElementById('detailEmail')?.value || '',
    department: document.getElementById('detailDepartment')?.value || '',
    campus: document.getElementById('detailCampus')?.value || '',
    status: document.getElementById('detailStatus')?.value || '',
  };
}

initPage({
  onReady: async () => {
    const panel = document.getElementById('studentDetailsPanel');
    const clearBtn = document.getElementById('clearSelectionBtn');
    const fetchBtn = document.getElementById('fetchProfileBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const controls = fetchBtn?.parentElement;

    const editBtn = document.createElement('button');
    editBtn.id = 'editBtn';
    editBtn.type = 'button';
    editBtn.className =
      'bg-white hover:bg-gray-50 text-[#004D20] border border-gray-300 px-4 py-1.5 rounded text-xs font-medium transition shadow-xs';
    editBtn.textContent = 'Edit';

    const saveBtn = document.createElement('button');
    saveBtn.id = 'saveBtn';
    saveBtn.type = 'button';
    saveBtn.className =
      'hidden bg-[#10B981] hover:bg-[#059669] text-white px-4 py-1.5 rounded text-xs font-semibold transition shadow-xs';
    saveBtn.textContent = 'Save';

    if (controls) {
      controls.insertBefore(editBtn, clearBtn);
      controls.insertBefore(saveBtn, clearBtn);
    }

    const advancedLink = document.querySelector('a[href="#"]');
    if (advancedLink?.textContent?.includes('Advanced Student Directory Search')) {
      advancedLink.href = SEARCH_PAGE;
    }

    clearBtn?.addEventListener('click', async (event) => {
      event.preventDefault();
      await repo.clearSelected();
      notify('Selection cleared', 'success');
      showEmptySelection();
      setEditMode(false);
    });

    cancelBtn?.addEventListener('click', (event) => {
      event.preventDefault();
      window.history.back();
    });

    editBtn.addEventListener('click', (event) => {
      event.preventDefault();
      if (panel?.dataset.empty === 'true') return;
      setEditMode(true);
    });

    saveBtn.addEventListener('click', async (event) => {
      event.preventDefault();
      const updated = readStudentFromForm();
      await repo.save(updated);
      notify('Student saved', 'success');
      setEditMode(false);
    });

    fetchBtn?.addEventListener('click', async (event) => {
      event.preventDefault();
      const student = await repo.getSelected();
      if (!student) {
        showEmptySelection();
        return;
      }
      showStudentDetails(student);
      setEditMode(false);
    });

    const student = await repo.getSelected();
    if (!student) {
      showEmptySelection();
      return;
    }

    showStudentDetails(student);
  },
});
