import { escapeHtml } from '../models/utils.js';

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Inicio', icon: 'bi-house', rootHref: './index.html', viewHref: '../index.html' },
  { key: 'programas', label: 'Programas', icon: 'bi-journal-bookmark', rootHref: './views/programas.html', viewHref: './programas.html' },
  { key: 'aprendices', label: 'Aprendices', icon: 'bi-people', rootHref: './views/aprendices.html', viewHref: './aprendices.html' },
  { key: 'instructores', label: 'Instructores', icon: 'bi-person-badge', rootHref: './views/instructores.html', viewHref: './instructores.html' },
  { key: 'cursos', label: 'Cursos', icon: 'bi-easel', rootHref: './views/cursos.html', viewHref: './cursos.html' },
  { key: 'matriculas', label: 'Matrículas', icon: 'bi-card-checklist', rootHref: './views/matriculas.html', viewHref: './matriculas.html' },
  { key: 'calificaciones', label: 'Calificaciones', icon: 'bi-award', rootHref: './views/calificaciones.html', viewHref: './calificaciones.html' },
];

export function initAppShell({ activePage = 'dashboard', isRoot = false } = {}) {
  const headerSlot = document.getElementById('app-header');
  if (!headerSlot) return;

  const linksHtml = NAV_ITEMS.map((item) => {
    const href = isRoot ? item.rootHref : item.viewHref;
    const isCurrent = item.key === activePage;
    return `
      <li class="nav-item">
        <a
          href="${href}"
          class="nav-link px-3 py-1 rounded-2 small ${isCurrent ? 'active bg-dark text-white fw-semibold' : 'text-secondary'}"
          ${isCurrent ? 'aria-current="page"' : ''}
        >${escapeHtml(item.label)}</a>
      </li>
    `;
  }).join('');

  const homeHref = isRoot ? './index.html' : '../index.html';

  headerSlot.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-light app-topbar py-2">
      <div class="container">
        <a href="${homeHref}" class="navbar-brand fw-semibold text-dark fs-6 d-flex align-items-center gap-2">
          <span class="d-inline-flex align-items-center justify-content-center rounded-2 bg-dark text-white fw-bold" style="width:28px;height:28px;font-size:0.78rem;">PA</span>
          <span>Portal Académico</span>
        </a>
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#topNav"
          aria-controls="topNav"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="topNav">
          <ul class="navbar-nav ms-auto gap-1 mb-2 mb-lg-0">
            ${linksHtml}
          </ul>
        </div>
      </div>
    </nav>
  `;
}

export function badge(text, variant = 'neutral') {
  const bsMap = {
    neutral: 'bg-secondary-subtle text-secondary-emphasis',
    success: 'bg-success-subtle text-success-emphasis',
    danger: 'bg-danger-subtle text-danger-emphasis',
    warning: 'bg-warning-subtle text-warning-emphasis',
    info: 'bg-primary-subtle text-primary-emphasis',
  };
  const cls = bsMap[variant] ?? 'bg-secondary-subtle text-secondary-emphasis';
  return `<span class="badge rounded-pill ${cls}">${escapeHtml(text)}</span>`;
}

function getToastContainer() {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  return container;
}

export function toast(message, type = 'info', durationMs = 3500) {
  const container = getToastContainer();
  const item = document.createElement('div');
  item.className = `toast toast--${type}`;
  item.setAttribute('role', type === 'error' ? 'alert' : 'status');
  item.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button type="button" class="toast-close" aria-label="Cerrar">&times;</button>
  `;
  const remove = () => item.remove();
  item.querySelector('.toast-close')?.addEventListener('click', remove);
  container.appendChild(item);
  if (durationMs > 0) setTimeout(remove, durationMs);
}

export function loadingState(container, rows = 4) {
  const skeletonRows = Array.from({ length: rows })
    .map(() => '<div class="skeleton-row"></div>')
    .join('');
  container.innerHTML = `<div class="skeleton-list">${skeletonRows}</div>`;
}

export function emptyState(container, title, message = '') {
  container.innerHTML = `
    <div class="state-box" role="status">
      <p class="state-title">${escapeHtml(title)}</p>
      ${message ? `<p class="state-desc">${escapeHtml(message)}</p>` : ''}
    </div>
  `;
}

export function errorState(container, message, onRetry = null) {
  container.innerHTML = `
    <div class="state-box" role="alert">
      <p class="state-title">No fue posible cargar la información</p>
      <p class="state-desc">${escapeHtml(message)}</p>
      ${onRetry ? '<button type="button" class="btn btn-outline-secondary btn-sm" data-retry>Reintentar</button>' : ''}
    </div>
  `;
  if (onRetry) container.querySelector('[data-retry]')?.addEventListener('click', onRetry);
}

export function renderTable(
  container,
  columns,
  rows,
  actions = [],
  { sortKey = null, sortDir = 'asc', onSort = null, emptyMessage = 'No hay registros registrados todavía.' } = {}
) {
  if (!rows.length) {
    emptyState(container, 'Sin resultados', emptyMessage);
    return;
  }

  const headHtml = columns
    .map((col) => {
      if (!col.sortable || !onSort) {
        return `<th scope="col">${escapeHtml(col.label)}</th>`;
      }
      const isSorted = sortKey === col.key;
      const arrow = isSorted ? (sortDir === 'asc' ? '↑' : '↓') : '↕';
      return `
        <th scope="col">
          <button type="button" class="sort-btn" data-sort-key="${escapeHtml(col.key)}">
            <span>${escapeHtml(col.label)}</span>
            <span aria-hidden="true">${arrow}</span>
          </button>
        </th>
      `;
    })
    .join('');

  const hasActions = actions.length > 0;
  const bodyHtml = rows
    .map((row) => {
      const cells = columns
        .map((col) => {
          const content = col.render ? col.render(row) : escapeHtml(row[col.key] ?? '—');
          const cls = col.numeric ? ' class="num-cell"' : '';
          return `<td${cls}>${content}</td>`;
        })
        .join('');

      const actionsCell = hasActions
        ? `<td>
            <div class="table-actions">
              ${actions
                .map(
                  (act, idx) => `
                  <button
                    type="button"
                    class="btn ${act.className ?? 'btn-sm btn-outline-secondary'}"
                    data-action-idx="${idx}"
                    data-row-id="${escapeHtml(row.id)}"
                  >${escapeHtml(act.label)}</button>
                `
                )
                .join('')}
            </div>
          </td>`
        : '';

      return `<tr>${cells}${actionsCell}</tr>`;
    })
    .join('');

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead class="table-light">
          <tr>
            ${headHtml}
            ${hasActions ? '<th scope="col">Acciones</th>' : ''}
          </tr>
        </thead>
        <tbody>${bodyHtml}</tbody>
      </table>
    </div>
  `;

  if (onSort) {
    container.querySelectorAll('[data-sort-key]').forEach((btn) => {
      btn.addEventListener('click', () => onSort(btn.getAttribute('data-sort-key')));
    });
  }

  if (hasActions) {
    container.querySelectorAll('[data-action-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-action-idx'));
        const rowId = btn.getAttribute('data-row-id');
        const row = rows.find((item) => String(item.id) === String(rowId));
        if (row && actions[idx]?.onClick) actions[idx].onClick(row);
      });
    });
  }
}

function applyFormErrors(form, errors = {}) {
  form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  form.querySelectorAll('.field-error').forEach((el) => el.remove());

  let firstInvalid = null;
  for (const [fieldName, message] of Object.entries(errors)) {
    const input = form.querySelector(`[name="${CSS.escape(fieldName)}"]`);
    if (!input) continue;
    input.classList.add('is-invalid');
    const errorEl = document.createElement('p');
    errorEl.className = 'field-error';
    errorEl.textContent = message;
    input.closest('.form-field')?.appendChild(errorEl);
    if (!firstInvalid) firstInvalid = input;
  }
  firstInvalid?.focus();
}

export function openModal({ title, formHtml, submitLabel = 'Guardar', onSubmit }) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const titleId = `modal-title-${Date.now()}`;

  backdrop.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="${titleId}">
      <div class="modal-header">
        <h2 id="${titleId}" class="modal-title">${escapeHtml(title)}</h2>
        <button type="button" class="btn-close" data-close-modal aria-label="Cerrar"></button>
      </div>
      <form novalidate>
        <div class="modal-body">${formHtml}</div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary btn-sm" data-close-modal>Cancelar</button>
          <button type="submit" class="btn btn-brand btn-sm" data-submit-modal>${escapeHtml(submitLabel)}</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(backdrop);
  const form = backdrop.querySelector('form');
  const submitBtn = backdrop.querySelector('[data-submit-modal]');
  form.querySelector('input, select')?.focus();

  const close = () => {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
  };
  document.addEventListener('keydown', onKeyDown);
  backdrop.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const setErrors = (errors) => applyFormErrors(form, errors);
    setErrors({});
    submitBtn.disabled = true;
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Guardando...';
    try {
      await onSubmit(formData, setErrors, close);
    } finally {
      if (document.body.contains(backdrop)) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });
}

export function confirmDialog({
  title = 'Confirmar acción',
  message = '¿Deseas continuar?',
  confirmLabel = 'Eliminar',
} = {}) {
  return new Promise((resolve) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    const titleId = `confirm-title-${Date.now()}`;

    backdrop.innerHTML = `
      <div class="modal-dialog" role="alertdialog" aria-modal="true" aria-labelledby="${titleId}">
        <div class="modal-header">
          <h2 id="${titleId}" class="modal-title">${escapeHtml(title)}</h2>
          <button type="button" class="btn-close" data-cancel aria-label="Cerrar"></button>
        </div>
        <div class="modal-body">
          <p class="mb-0 text-secondary">${escapeHtml(message)}</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary btn-sm" data-cancel>Cancelar</button>
          <button type="button" class="btn btn-danger btn-sm" data-confirm>${escapeHtml(confirmLabel)}</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);
    const cleanup = (res) => {
      document.removeEventListener('keydown', onKeyDown);
      backdrop.remove();
      resolve(res);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') cleanup(false);
    };
    document.addEventListener('keydown', onKeyDown);
    backdrop.querySelector('[data-confirm]')?.addEventListener('click', () => cleanup(true));
    backdrop.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', () => cleanup(false)));
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) cleanup(false);
    });
  });
}
