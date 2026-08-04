/**
 * Shared utilities for iCampus
 * Provides reusable functions for search/filter, validation, and common UI patterns
 */

// ============================================================
// TABLE AND SEARCH UTILITIES
// ============================================================

/**
 * Create a reusable table filter/search handler
 * @param {string} searchInputId - ID of the search input element
 * @param {string} rowsContainerId - ID of the tbody container
 * @param {Array} dataArray - Array of objects to filter
 * @param {Function} renderRow - Function to render each row (receives data object, index)
 * @param {Function} onCountChange - Optional callback when filtered count changes
 * @returns {Object} Filter controller with render() and filter() methods
 */
function createTableFilter(searchInputId, rowsContainerId, dataArray, renderRow, onCountChange) {
  const searchInput = document.getElementById(searchInputId);
  const container = document.getElementById(rowsContainerId);

  if (!searchInput || !container) {
    console.warn(`createTableFilter: Missing elements (${searchInputId}, ${rowsContainerId})`);
    return { render: () => {} };
  }

  let filteredData = [...dataArray];

  const filter = () => {
    const query = searchInput.value.trim().toLowerCase();
    filteredData = dataArray.filter(item =>
      Object.values(item).join(' ').toLowerCase().includes(query)
    );
    render();
  };

  const render = () => {
    container.textContent = '';
    filteredData.forEach((item, index) => {
      const row = renderRow(item, index);
      if (row) container.appendChild(row);
    });
    if (onCountChange) {
      onCountChange(filteredData.length);
    }
  };

  // Attach event listener to search input
  searchInput.addEventListener('input', filter);

  return { render, filter, getFiltered: () => [...filteredData] };
}

/**
 * Create a table cell (td) element with text
 * @param {string} text - Cell content
 * @param {Object} options - Optional: { className, bold, clickHandler }
 * @returns {HTMLTableCellElement}
 */
function createCell(text, options = {}) {
  const td = document.createElement('td');
  td.className = options.className || 'px-4 py-3';
  td.textContent = text;

  if (options.bold) {
    td.style.fontWeight = 'bold';
  }

  if (options.clickHandler) {
    td.style.cursor = 'pointer';
    td.addEventListener('click', options.clickHandler);
  }

  return td;
}

/**
 * Create a table row (tr) element
 * @param {Array} cellsData - Array of cell content or { content, options } objects
 * @param {Object} rowOptions - Optional: { className, alternateRow }
 * @returns {HTMLTableRowElement}
 */
function createRow(cellsData, rowOptions = {}) {
  const tr = document.createElement('tr');
  if (rowOptions.alternateRow) {
    tr.className = rowOptions.alternateRow % 2 ? 'bg-gray-50' : 'bg-white';
  }

  cellsData.forEach(cellData => {
    if (typeof cellData === 'string') {
      tr.appendChild(createCell(cellData));
    } else {
      tr.appendChild(createCell(cellData.content || '', cellData.options || {}));
    }
  });

  return tr;
}

// ============================================================
// FORM VALIDATION
// ============================================================

/**
 * Show feedback message (success/error/warning)
 * @param {string} elementId - ID of feedback element
 * @param {string} message - Message to display
 * @param {string} type - 'success', 'error', 'warning' (default: 'success')
 * @param {number} duration - Auto-hide after milliseconds (0 = no auto-hide)
 */
function showFeedback(elementId, message, type = 'success', duration = 0) {
  const element = document.getElementById(elementId);
  if (!element) return;

  element.textContent = message;
  element.className = `feedback feedback-${type}`;
  element.classList.remove('hidden');

  if (duration > 0) {
    setTimeout(() => {
      element.classList.add('hidden');
    }, duration);
  }
}

/**
 * Hide feedback message
 * @param {string} elementId - ID of feedback element
 */
function hideFeedback(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.add('hidden');
  }
}

/**
 * Validate required field
 * @param {HTMLInputElement|HTMLSelectElement} input - Form input element
 * @returns {boolean}
 */
function isRequired(input) {
  return input && input.value && input.value.trim().length > 0;
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Validate password match
 * @param {string} password1 - First password
 * @param {string} password2 - Second password
 * @returns {boolean}
 */
function passwordsMatch(password1, password2) {
  return password1 && password2 && password1 === password2;
}

/**
 * Validate phone number (basic: digits, spaces, dashes, +)
 * @param {string} phone - Phone number to validate
 * @returns {boolean}
 */
function isValidPhone(phone) {
  const re = /^[+\d\s\-()]{7,}$/;
  return re.test(phone.trim());
}

// ============================================================
// MODAL UTILITIES
// ============================================================

/**
 * Toggle modal visibility
 * @param {string} modalId - ID of modal element
 * @param {boolean} show - true to show, false to hide
 */
function toggleModal(modalId, show = true) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  const backdrop = modal.closest('.modal-backdrop');
  if (backdrop) {
    if (show) {
      backdrop.classList.add('active');
    } else {
      backdrop.classList.remove('active');
    }
  }
}

/**
 * Create and show a simple confirmation modal
 * @param {string} title - Modal title
 * @param {string} message - Modal message
 * @param {Function} onConfirm - Callback for confirm button
 * @param {Function} onCancel - Optional callback for cancel button
 */
function showConfirmModal(title, message, onConfirm, onCancel) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop active';
  backdrop.id = 'confirmModal';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-header">
      <h2 class="modal-title">${title}</h2>
    </div>
    <div class="modal-body">
      <p>${message}</p>
    </div>
    <div class="modal-footer">
      <button id="confirmCancel" class="btn-secondary">Cancel</button>
      <button id="confirmOk" class="btn-primary">Confirm</button>
    </div>
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  document.getElementById('confirmOk').addEventListener('click', () => {
    backdrop.remove();
    if (onConfirm) onConfirm();
  });

  document.getElementById('confirmCancel').addEventListener('click', () => {
    backdrop.remove();
    if (onCancel) onCancel();
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      backdrop.remove();
      if (onCancel) onCancel();
    }
  });
}

// ============================================================
// MENU AND TOGGLE UTILITIES
// ============================================================

/**
 * Toggle visibility of an element
 * @param {string} elementId - ID of element to toggle
 */
function toggleElement(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.toggle('hidden');
  }
}

/**
 * Setup a toggle button for an element
 * @param {string} buttonId - ID of toggle button
 * @param {string} targetId - ID of element to toggle
 */
function setupToggleButton(buttonId, targetId) {
  const button = document.getElementById(buttonId);
  const target = document.getElementById(targetId);

  if (button && target) {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      target.classList.toggle('hidden');
    });
  }
}

// ============================================================
// EXPORT UTILITIES
// ============================================================

/**
 * Export array of objects to CSV file
 * @param {Array} data - Array of objects
 * @param {string} filename - Output filename
 * @param {Array} columns - Optional: column names to export (defaults to all keys)
 */
function exportToCSV(data, filename, columns = null) {
  if (!data || data.length === 0) {
    console.warn('exportToCSV: No data to export');
    return;
  }

  const cols = columns || Object.keys(data[0]);
  const header = cols.join(',');
  const rows = data.map(item =>
    cols.map(col => {
      const value = item[col] || '';
      // Escape quotes and wrap if contains special chars
      return typeof value === 'string' && value.includes(',')
        ? `"${value.replace(/"/g, '""')}"` : value;
    }).join(',')
  );

  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

// ============================================================
// DATE UTILITIES
// ============================================================

/**
 * Format date to DD-MMM-YYYY (e.g., "05-Jun-2026")
 * @param {Date} date - Date to format
 * @returns {string}
 */
function formatDate(date) {
  if (!(date instanceof Date)) {
    date = new Date(date);
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).replace(/ /g, '-');
}

/**
 * Get current date in DD-MMM-YYYY format
 * @returns {string}
 */
function getCurrentDate() {
  return formatDate(new Date());
}

// ============================================================
// UTILITY HELPERS
// ============================================================

/**
 * Debounce function for event handlers
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function}
 */
function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Check if element is visible
 * @param {HTMLElement} element - Element to check
 * @returns {boolean}
 */
function isVisible(element) {
  return element && !element.classList.contains('hidden');
}
