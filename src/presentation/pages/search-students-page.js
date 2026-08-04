import {
  initPage,
  createMockStudentRepository,
  createSearchStudentsUseCase,
} from '../../bootstrap/initPage.js';
import { wireLegacyHeaderDropdowns } from '../components/AppHeader.js';
import { renderDataTable } from '../components/DataTable.js';

const DETAILS_PAGE = 'View student details.html';
const repo = createMockStudentRepository();
const searchStudents = createSearchStudentsUseCase(repo);

/** @param {HTMLSelectElement|null} select @param {string} sentinel */
function readSelect(select, sentinel) {
  if (!select || !select.value || select.value === sentinel) return undefined;
  return select.value;
}

initPage({
  onReady() {
    wireLegacyHeaderDropdowns();

    const searchWord = document.getElementById('searchWord');
    const activeStudents = document.getElementById('activeStudents');
    const sexSelect = document.getElementById('sexSelect');
    const deptSelect = document.getElementById('deptSelect');
    const degreeSelect = document.getElementById('degreeSelect');
    const programSelect = document.getElementById('programSelect');
    const campusSelect = document.getElementById('campusSelect');
    const statusSelect = document.getElementById('statusSelect');
    const searchResults = document.getElementById('searchResults');
    const resultsTableMount = document.getElementById('resultsTableMount');
    const resultCount = document.getElementById('resultCount');
    const resultSummary = document.getElementById('resultSummary');
    const clearSearch = document.getElementById('clearSearch');
    const clearResults = document.getElementById('clearResults');
    const form = document.querySelector('form');

    const hideResults = () => {
      searchResults?.classList.add('hidden');
      if (resultCount) resultCount.textContent = 'Ready to search students';
      if (resultSummary) {
        resultSummary.textContent = 'Enter a search keyword and select filters to view students.';
      }
      if (resultsTableMount) resultsTableMount.innerHTML = '';
    };

    const getFilters = () => {
      /** @type {import('../../domain/ports/StudentRepositoryPort.js').StudentSearchFilters} */
      const filters = { query: searchWord?.value.trim() || '' };

      if (activeStudents?.checked) filters.status = 'Active';
      const status = readSelect(statusSelect, '-All-');
      if (status) filters.status = status;

      filters.sex = readSelect(sexSelect, '-Select-');
      filters.department = readSelect(deptSelect, '-All Depts-');
      filters.degree = readSelect(degreeSelect, '-All Degrees-');
      filters.program = readSelect(programSelect, '-All Programs-');
      filters.campus = readSelect(campusSelect, '-All Campuses-');

      return filters;
    };

    const renderResults = (students) => {
      if (!searchResults || !resultsTableMount || !resultCount || !resultSummary) return;

      searchResults.classList.remove('hidden');

      if (!students.length) {
        resultCount.textContent = 'No matching students found';
        resultSummary.textContent = 'Try a broader keyword or change the filters.';
      renderDataTable(resultsTableMount, {
        columns: [
          { key: 'id', label: 'Student ID' },
          { key: 'name', label: 'Name' },
          { key: 'program', label: 'Program' },
          { key: 'status', label: 'Status' },
          { key: 'action', label: 'Action' },
        ],
        rows: [],
        emptyTitle: 'No matching students found',
        emptyHint: 'Try a broader keyword or change the filters.',
        caption: 'Student search results',
        tableClassName: 'min-w-full border border-gray-200 text-sm',
        theadClassName: 'bg-gray-800 text-white',
      });
        return;
      }

      resultCount.textContent = `${students.length} student${students.length === 1 ? '' : 's'} found`;
      resultSummary.textContent = 'Showing results for your current search criteria.';

      renderDataTable(resultsTableMount, {
        columns: [
          { key: 'id', label: 'Student ID' },
          { key: 'name', label: 'Name' },
          { key: 'program', label: 'Program' },
          {
            key: 'status',
            label: 'Status',
            render: (row) => String(row.status || 'N/A'),
          },
          {
            key: 'action',
            label: 'Action',
            render: (row) =>
              `<a href="${DETAILS_PAGE}" class="text-[#004D20] font-semibold hover:underline view-student" data-student-id="${row.id}">View</a>`,
          },
        ],
        rows: students,
        caption: 'Student search results',
        tableClassName: 'min-w-full border border-gray-200 text-sm',
        theadClassName: 'bg-gray-800 text-white',
      });
    };

    const performSearch = async (event) => {
      event?.preventDefault();
      const students = await searchStudents.execute(getFilters());
      renderResults(students);
    };

    const resetFilters = () => {
      if (searchWord) searchWord.value = '';
      if (activeStudents) activeStudents.checked = true;
      if (sexSelect) sexSelect.value = '-Select-';
      if (deptSelect) deptSelect.value = '-All Depts-';
      if (degreeSelect) degreeSelect.value = '-All Degrees-';
      if (programSelect) programSelect.value = '-All Programs-';
      if (campusSelect) campusSelect.value = '-All Campuses-';
      if (statusSelect) statusSelect.value = '-All-';
      hideResults();
    };

    resultsTableMount?.addEventListener('click', async (event) => {
      const viewLink = event.target.closest('.view-student');
      if (!viewLink) return;
      event.preventDefault();
      const studentId = viewLink.dataset.studentId;
      if (!studentId) return;
      await repo.setSelectedId(studentId);
      window.location.href = DETAILS_PAGE;
    });

    form?.addEventListener('submit', performSearch);
    clearSearch?.addEventListener('click', resetFilters);
    clearResults?.addEventListener('click', resetFilters);
  },
});
