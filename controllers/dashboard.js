import { api } from '../models/api.js';
import { escapeHtml } from '../models/utils.js';
import { badge, initAppShell, renderTable } from '../views/ui.js';

initAppShell({ activePage: 'dashboard', isRoot: true });

const kpiGrid = document.getElementById('kpi-grid');
const recentPrograms = document.getElementById('recent-programs');
const serverStatus = document.getElementById('server-status');
const btnRefresh = document.getElementById('btn-refresh');

function renderKpis(data) {
  const { programas, aprendices, instructores, cursos, matriculas, calificaciones } = data;
  const activePrograms = programas.filter((p) => p.estado === true).length;
  const activeAprendices = aprendices.filter((a) => a.estado === 'Activo').length;
  const activeInstructores = instructores.filter((i) => i.estado === true).length;

  const cards = [
    { href: './views/programas.html', label: 'Programas', icon: 'bi-journal-bookmark', value: programas.length, meta: `${activePrograms} activo(s)` },
    { href: './views/aprendices.html', label: 'Aprendices', icon: 'bi-people', value: aprendices.length, meta: `${activeAprendices} activo(s)` },
    { href: './views/instructores.html', label: 'Instructores', icon: 'bi-person-badge', value: instructores.length, meta: `${activeInstructores} activo(s)` },
    { href: './views/cursos.html', label: 'Cursos', icon: 'bi-easel', value: cursos.length, meta: 'Próximamente' },
    { href: './views/matriculas.html', label: 'Matrículas', icon: 'bi-card-checklist', value: matriculas.length, meta: 'Próximamente' },
    { href: './views/calificaciones.html', label: 'Calificaciones', icon: 'bi-award', value: calificaciones.length, meta: 'Próximamente' },
  ];

  kpiGrid.innerHTML = cards
    .map(
      (c) => `
      <div class="col-sm-6 col-lg-4">
        <a href="${c.href}" class="card app-card shadow-sm h-100 text-decoration-none text-dark kpi-link">
          <div class="card-body d-flex align-items-center justify-content-between p-3">
            <div>
              <div class="text-secondary small fw-medium">${escapeHtml(c.label)}</div>
              <div class="fs-3 fw-bold lh-sm">${escapeHtml(c.value)}</div>
              <div class="text-muted small">${escapeHtml(c.meta)}</div>
            </div>
            <i class="bi ${c.icon} fs-3 text-success"></i>
          </div>
        </a>
      </div>
    `
    )
    .join('');

  renderTable(
    recentPrograms,
    [
      { key: 'codigo', label: 'Código' },
      { key: 'nombre', label: 'Programa' },
      { key: 'nivel', label: 'Nivel' },
      { key: 'estado', label: 'Estado', render: (r) => badge(r.estado ? 'Activo' : 'Inactivo', r.estado ? 'success' : 'danger') },
    ],
    programas.slice(-5).reverse(),
    [],
    { emptyMessage: 'Aún no hay programas creados. Entra al módulo Programas para registrar el primero.' }
  );
}

async function loadDashboard() {
  serverStatus.className = 'badge rounded-pill bg-secondary-subtle text-secondary-emphasis';
  serverStatus.textContent = 'Conectando...';

  try {
    const [programas, aprendices, instructores, cursos, matriculas, calificaciones] =
      await Promise.all([
        api.getAll('programas'),
        api.getAll('aprendices'),
        api.getAll('instructores'),
        api.getAll('cursos'),
        api.getAll('matriculas'),
        api.getAll('calificaciones'),
      ]);

    serverStatus.className = 'badge rounded-pill bg-success-subtle text-success-emphasis';
    serverStatus.textContent = 'API conectada';
    renderKpis({ programas, aprendices, instructores, cursos, matriculas, calificaciones });
  } catch {
    serverStatus.className = 'badge rounded-pill bg-danger-subtle text-danger-emphasis';
    serverStatus.textContent = 'API sin conexión';
    kpiGrid.innerHTML = '';
    recentPrograms.innerHTML = '';
  }
}

btnRefresh.addEventListener('click', loadDashboard);
loadDashboard();
