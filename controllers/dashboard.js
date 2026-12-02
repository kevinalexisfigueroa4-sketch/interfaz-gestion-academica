import { api } from '../models/api.js';
import { getFullName } from '../models/relations.js';
import { escapeHtml } from '../models/utils.js';
import { badge, initAppShell, renderTable } from '../views/ui.js';

initAppShell({ activePage: 'dashboard', isRoot: true });

const kpiGrid = document.getElementById('kpi-grid');
const recentPrograms = document.getElementById('recent-programs');
const recentInstructores = document.getElementById('recent-instructores');
const serverStatus = document.getElementById('server-status');
const btnRefresh = document.getElementById('btn-refresh');

function renderSummary(data) {
  const { programas, aprendices, instructores } = data;
  const activePrograms = programas.filter((p) => p.estado === true).length;
  const activeAprendices = aprendices.filter((a) => a.estado === 'Activo').length;
  const activeInstructores = instructores.filter((i) => i.estado === true).length;

  const stats = [
    { href: './views/programas.html', label: 'Programas', total: programas.length, sub: `${activePrograms} activos` },
    { href: './views/aprendices.html', label: 'Aprendices', total: aprendices.length, sub: `${activeAprendices} activos` },
    { href: './views/instructores.html', label: 'Instructores', total: instructores.length, sub: `${activeInstructores} activos` },
  ];

  kpiGrid.innerHTML = `
    <div class="row g-0">
      ${stats
        .map(
          (s, idx) => `
          <div class="col-md-4 ${idx < stats.length - 1 ? 'border-end border-secondary-subtle' : ''}">
            <a href="${s.href}" class="d-block p-3 p-md-4 text-decoration-none text-body">
              <div class="text-body-secondary small mb-1">${escapeHtml(s.label)}</div>
              <div class="d-flex align-items-baseline gap-2">
                <span class="fs-3 fw-bold lh-1">${escapeHtml(s.total)}</span>
                <span class="text-body-secondary small">${escapeHtml(s.sub)}</span>
              </div>
            </a>
          </div>
        `
        )
        .join('')}
    </div>
  `;

  renderTable(
    recentPrograms,
    [
      { key: 'codigo', label: 'Código' },
      { key: 'nombre', label: 'Programa' },
      { key: 'estado', label: 'Estado', render: (r) => badge(r.estado ? 'Activo' : 'Inactivo', r.estado ? 'success' : 'danger') },
    ],
    programas.slice(-5).reverse(),
    [],
    { emptyMessage: 'Sin programas registrados.' }
  );

  renderTable(
    recentInstructores,
    [
      { key: 'nombres', label: 'Instructor', render: (r) => escapeHtml(getFullName(r)) },
      { key: 'especialidad', label: 'Especialidad' },
      { key: 'estado', label: 'Estado', render: (r) => badge(r.estado ? 'Activo' : 'Inactivo', r.estado ? 'success' : 'danger') },
    ],
    instructores.slice(-5).reverse(),
    [],
    { emptyMessage: 'Sin instructores registrados.' }
  );
}

async function loadDashboard() {
  serverStatus.className = 'badge rounded-pill bg-secondary-subtle text-secondary-emphasis';
  serverStatus.textContent = 'Conectando...';

  try {
    const [programas, aprendices, instructores] = await Promise.all([
      api.getAll('programas'),
      api.getAll('aprendices'),
      api.getAll('instructores'),
    ]);

    serverStatus.className = 'badge rounded-pill bg-success-subtle text-success-emphasis';
    serverStatus.textContent = 'API conectada';
    renderSummary({ programas, aprendices, instructores });
  } catch {
    serverStatus.className = 'badge rounded-pill bg-danger-subtle text-danger-emphasis';
    serverStatus.textContent = 'API sin conexión';
    kpiGrid.innerHTML = '';
    recentPrograms.innerHTML = '';
    recentInstructores.innerHTML = '';
  }
}

btnRefresh.addEventListener('click', loadDashboard);
loadDashboard();
