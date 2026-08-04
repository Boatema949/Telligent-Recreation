/**
 * @typedef {{
 *   key: string,
 *   label: string,
 *   render?: (row: Record<string, unknown>) => string
 * }} DataTableColumn
 */

/**
 * @param {HTMLElement} mount
 * @param {{
 *   columns: DataTableColumn[],
 *   rows?: Record<string, unknown>[],
 *   loading?: boolean,
 *   emptyTitle?: string,
 *   emptyHint?: string,
 *   caption?: string,
 *   tableClassName?: string
 * }} props
 */
export function renderDataTable(mount, props) {
  if (!mount) return;

  mount.innerHTML = '';

  if (props.loading) {
    mount.appendChild(createStateBlock('Loading…', 'Please wait while results load.', true));
    return;
  }

  if (!props.rows || props.rows.length === 0) {
    mount.appendChild(
      createStateBlock(
        props.emptyTitle || 'No results',
        props.emptyHint || 'Try adjusting your filters.',
        false
      )
    );
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'table-container';

  const table = document.createElement('table');
  table.className = props.tableClassName || 'min-w-full border border-gray-200 text-sm';

  if (props.caption) {
    const caption = document.createElement('caption');
    caption.className = 'sr-only';
    caption.textContent = props.caption;
    table.appendChild(caption);
  }

  const thead = document.createElement('thead');
  if (props.theadClassName) thead.className = props.theadClassName;
  thead.innerHTML = `<tr>${props.columns
    .map((column) => `<th scope="col" class="px-4 py-3 text-left">${column.label}</th>`)
    .join('')}</tr>`;
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  props.rows.forEach((row, index) => {
    const tr = document.createElement('tr');
    tr.className = index % 2 === 0 ? 'bg-gray-50' : 'bg-white';
    tr.innerHTML = props.columns
      .map((column) => {
        const content = column.render ? column.render(row) : String(row[column.key] ?? '');
        return `<td class="px-4 py-3 text-sm text-gray-700">${content}</td>`;
      })
      .join('');
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  wrapper.appendChild(table);
  mount.appendChild(wrapper);
}

/**
 * @param {HTMLElement} mount
 * @param {{
 *   title: string,
 *   hint?: string,
 *   iconClass?: string
 * }} props
 */
export function renderEmptyState(mount, props) {
  if (!mount) return;
  mount.innerHTML = '';
  mount.appendChild(createStateBlock(props.title, props.hint || '', false, props.iconClass));
}

/**
 * @param {string} title
 * @param {string} hint
 * @param {boolean} [busy]
 * @param {string} [iconClass]
 */
function createStateBlock(title, hint, busy = false, iconClass = 'fa-folder-open') {
  const wrap = document.createElement('div');
  wrap.className = 'py-10 text-center text-gray-500';
  wrap.setAttribute('role', busy ? 'status' : 'status');
  wrap.setAttribute('aria-live', 'polite');
  wrap.innerHTML = `
    <i class="fa-solid ${busy ? 'fa-spinner fa-spin' : iconClass} text-3xl mb-3 block text-gray-400" aria-hidden="true"></i>
    <p class="font-semibold text-gray-700">${title}</p>
    ${hint ? `<p class="text-sm mt-1">${hint}</p>` : ''}`;
  return wrap;
}
