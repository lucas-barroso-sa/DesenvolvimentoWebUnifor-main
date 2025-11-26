// Importa CSS e JS do Bootstrap diretamente da node_modules
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css'; 

//agendamentos.js
import { initAgendamentos } from './agendamentos.js';
import { api } from './utils/api.js';
import { mostrarErro, mostrarSucesso } from './utils/notifications.js';
import { connectWebSocket, onEstatisticasAtualizar } from './utils/websocket.js';
import { Chart, registerables } from 'chart.js';

// Registra todos os componentes do Chart.js
Chart.register(...registerables);

// Importa autenticação
import { getUsuarioAtual, logout } from './auth.js';

// Layout profissional
const root = document.getElementById('app');

function criarNavbar() {
  const usuario = getUsuarioAtual();
  const iniciais = usuario ? usuario.name.substring(0, 2).toUpperCase() : 'U';
  
  return /*html*/`
<nav class="navbar navbar-expand-lg navbar-modern">
  <div class="container-fluid">
    <a class="navbar-brand navbar-brand-modern" href="#">
      <i class="bi bi-calendar-check-fill"></i>
      Sistema de Agendamentos
    </a>
  <button 
    class="navbar-toggler" 
    type="button" 
    data-bs-toggle="collapse" 
    data-bs-target="#navbarNav"
      aria-controls="navbarNav"
      aria-expanded="false"
      aria-label="Toggle navigation"
  >
    <span class="navbar-toggler-icon"></span>
  </button>
    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav me-auto">
        <li class="nav-item">
          <a class="nav-link nav-link-modern active" href="#" id="linkDashboard">
            <i class="bi bi-speedometer2 me-1"></i>Dashboard
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link nav-link-modern" href="#" id="linkAgendamentos">
            <i class="bi bi-calendar-event me-1"></i>Agendamentos
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link nav-link-modern" href="#" id="linkUsuarios">
            <i class="bi bi-people me-1"></i>Usuários
          </a>
        </li>
      </ul>
      <div class="dropdown">
        <div class="user-dropdown-modern" data-bs-toggle="dropdown" aria-expanded="false">
          <div class="user-avatar-modern">
            ${iniciais}
          </div>
          <div class="user-info-modern d-none d-md-block">
            <div class="user-name-modern">${usuario ? usuario.name : 'Usuário'}</div>
            <div class="user-role-modern">
              <i class="bi ${usuario && usuario.type === 'admin' ? 'bi-shield-check' : 'bi-person'} me-1"></i>
              ${usuario && usuario.type === 'admin' ? 'Administrador' : 'Usuário'}
            </div>
          </div>
          <i class="bi bi-chevron-down ms-2 text-muted"></i>
        </div>
        <ul class="dropdown-menu dropdown-menu-end shadow-lg" style="min-width: 220px; border: none; border-radius: 12px; padding: 0.5rem;">
          <li class="px-3 py-2 border-bottom">
            <div class="d-flex align-items-center">
              <div class="user-avatar-modern me-2" style="width: 40px; height: 40px; font-size: 0.875rem;">
                ${iniciais}
              </div>
              <div>
                <div class="fw-semibold" style="font-size: 0.875rem;">${usuario ? usuario.name : 'Usuário'}</div>
                <div class="text-muted" style="font-size: 0.75rem;">${usuario ? usuario.email : ''}</div>
              </div>
            </div>
          </li>
          <li>
            <a class="dropdown-item py-2" href="#" style="border-radius: 8px; margin: 0.25rem;">
              <i class="bi bi-person me-2 text-primary"></i>Meu Perfil
            </a>
          </li>
          <li>
            <a class="dropdown-item py-2" href="#" style="border-radius: 8px; margin: 0.25rem;">
              <i class="bi bi-gear me-2 text-secondary"></i>Configurações
            </a>
          </li>
          <li><hr class="dropdown-divider my-2"></li>
          <li>
            <a class="dropdown-item py-2 text-danger" href="#" id="btnLogout" style="border-radius: 8px; margin: 0.25rem;">
              <i class="bi bi-box-arrow-right me-2"></i>Sair
            </a>
          </li>
    </ul>
      </div>
    </div>
  </div>
</nav>

<div class="main-container">
  <div class="content-wrapper">
    <main id="conteudoPrincipal" class="fade-in">
      <div class="text-center py-5">
        <div class="spinner-modern mx-auto"></div>
        <p class="mt-3 text-muted">Carregando...</p>
      </div>
    </main>
  </div>
</div>
`;
}

root.innerHTML = criarNavbar();

// Event listener para logout
document.getElementById('btnLogout').addEventListener('click', (e) => {
  e.preventDefault();
  logout();
});

// Atualiza links ativos
function atualizarLinkAtivo(linkAtivo) {
  document.querySelectorAll('.nav-link-modern').forEach(link => {
    link.classList.remove('active');
  });
  linkAtivo.classList.add('active');
}

const linkDashboard = document.getElementById('linkDashboard');
const linkAgendamentos = document.getElementById('linkAgendamentos');
const linkUsuarios = document.getElementById('linkUsuarios');

linkDashboard.addEventListener('click', (e) => {
  e.preventDefault();
  atualizarLinkAtivo(e.target.closest('.nav-link-modern'));
  carregarDashboard();
});

linkAgendamentos.addEventListener('click', (e) => {
  e.preventDefault();
  atualizarLinkAtivo(e.target.closest('.nav-link-modern'));
  initAgendamentos(); 
});

linkUsuarios.addEventListener('click', (e) => {
  e.preventDefault();
  atualizarLinkAtivo(e.target.closest('.nav-link-modern'));
  carregarUsuarios();
});

const data_dashboard = [
  {date: "10/02/2023",
    hora:"10:11",
    status:"ativo",
    id_user:"123"
  }
];
const data_info = {
  ativo:10,
  concluido: 20,
  cancelado: 30,
  users: 2000
};
function carregarDashboard() {
  const main = document.getElementById('conteudoPrincipal');
  main.innerHTML = /*html*/`
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1" style="color: var(--text-primary); font-weight: 700;">Dashboard</h2>
        <p class="text-muted mb-0">Visão geral do sistema de agendamentos</p>
      </div>
      <div class="d-none d-md-block">
        <span style="font-size: 0.875rem; color: #000000; font-weight: 500;">
          <i class="bi bi-clock me-1"></i>
          <span id="dataAtual"></span>
        </span>
      </div>
    </div>
    <div class="row g-3">
      <!-- Responsivo: col-12 em mobile, col-md-6 em tablet, col-lg-4 em desktop -->
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card card-modern h-100">
          <div class="card-header-modern">
            <i class="bi bi-calendar-check"></i>
            Agendamentos Ativos
          </div>
          <div class="card-body-modern">
            <h3 class="mb-0" style="font-size: 2.5rem; font-weight: 700; color: var(--primary);" id="agendamentosAtivosCount">0</h3>
            <p class="text-muted mb-0 mt-2" style="font-size: 0.875rem;">Agendamentos em andamento</p>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card card-modern h-100">
          <div class="card-header-modern" style="background: linear-gradient(135deg, #10b981, #059669);">
            <i class="bi bi-check-circle"></i>
            Concluídos
          </div>
          <div class="card-body-modern">
            <h3 class="mb-0" style="font-size: 2.5rem; font-weight: 700; color: #10b981;" id="agendamentosConcluidosCount">0</h3>
            <p class="text-muted mb-0 mt-2" style="font-size: 0.875rem;">Agendamentos finalizados</p>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card card-modern h-100">
          <div class="card-header-modern" style="background: linear-gradient(135deg, #ef4444, #dc2626);">
            <i class="bi bi-x-circle"></i>
            Cancelados
          </div>
          <div class="card-body-modern">
            <h3 class="mb-0" style="font-size: 2.5rem; font-weight: 700; color: #ef4444;" id="canceladosCount">0</h3>
            <p class="text-muted mb-0 mt-2" style="font-size: 0.875rem;">Agendamentos cancelados</p>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card card-modern h-100">
          <div class="card-header-modern" style="background: linear-gradient(135deg, #f59e0b, #d97706);">
            <i class="bi bi-people"></i>
            Usuários Ativos
          </div>
          <div class="card-body-modern">
            <h3 class="mb-0" style="font-size: 2.5rem; font-weight: 700; color: #f59e0b;" id="usuariosCadastradosCount">0</h3>
            <p class="text-muted mb-0 mt-2" style="font-size: 0.875rem;">Usuários cadastrados</p>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card card-modern h-100">
          <div class="card-header-modern" style="background: linear-gradient(135deg, #3b82f6, #2563eb);">
            <i class="bi bi-person-x"></i>
            Usuários Inativos
          </div>
          <div class="card-body-modern">
            <h3 class="mb-0" style="font-size: 2.5rem; font-weight: 700; color: #3b82f6;" id="usuariosInativosCount">0</h3>
            <p class="text-muted mb-0 mt-2" style="font-size: 0.875rem;">Usuários inativos</p>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card card-modern h-100">
          <div class="card-header-modern" style="background: linear-gradient(135deg, #8b5cf6, #7c3aed);">
            <i class="bi bi-calendar3"></i>
            Total
          </div>
          <div class="card-body-modern">
            <h3 class="mb-0" style="font-size: 2.5rem; font-weight: 700; color: #8b5cf6;" id="totalAgendamentosCount">0</h3>
            <p class="text-muted mb-0 mt-2" style="font-size: 0.875rem;">Total de agendamentos</p>
          </div>
          </div>
        </div>
      </div>

    <!-- Gráficos -->
    <div class="row g-3 mt-4">
      <div class="col-12 col-lg-6">
        <div class="card card-modern">
          <div class="card-header-modern">
            <i class="bi bi-pie-chart me-2"></i>
            Agendamentos por Status
          </div>
          <div class="card-body-modern">
            <canvas id="graficoStatus" style="max-height: 300px;"></canvas>
          </div>
        </div>
      </div>
      <div class="col-12 col-lg-6">
        <div class="card card-modern">
          <div class="card-header-modern">
            <i class="bi bi-bar-chart me-2"></i>
            Agendamentos por Mês
          </div>
          <div class="card-body-modern">
            <canvas id="graficoMensal" style="max-height: 300px;"></canvas>
          </div>
          </div>
        </div>
      </div>

    <!-- Botões de Exportação -->
    <div class="row g-3 mt-4">
      <div class="col-12">
        <div class="card card-modern">
          <div class="card-header-modern">
            <i class="bi bi-download me-2"></i>
            Exportar Dados
          </div>
          <div class="card-body-modern">
            <div class="d-flex flex-wrap gap-2">
              <button class="btn btn-modern btn-primary-modern" id="btnExportarAgendamentosCSV">
                <i class="bi bi-file-earmark-spreadsheet"></i> Agendamentos (CSV)
              </button>
              <button class="btn btn-modern" style="background: #3b82f6; color: white;" id="btnExportarAgendamentosJSON">
                <i class="bi bi-file-earmark-code"></i> Agendamentos (JSON)
              </button>
              <button class="btn btn-modern" style="background: #f59e0b; color: white;" id="btnExportarUsuariosCSV">
                <i class="bi bi-file-earmark-spreadsheet"></i> Usuários (CSV)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // Atualiza data atual
  const dataAtual = new Date().toLocaleDateString('pt-BR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const dataAtualEl = document.getElementById('dataAtual');
  if (dataAtualEl) {
    dataAtualEl.textContent = dataAtual.charAt(0).toUpperCase() + dataAtual.slice(1);
  }
  
  // Conecta WebSocket
  connectWebSocket();
  
  // Listener para atualizações em tempo real
  onEstatisticasAtualizar(() => {
    console.log('Estatísticas atualizadas via WebSocket');
    carregarEstatisticas();
  });
  
  // Listeners de exportação
  document.getElementById('btnExportarAgendamentosCSV').addEventListener('click', () => {
    exportarDados('/export/agendamentos/csv', 'agendamentos.csv');
  });
  
  document.getElementById('btnExportarAgendamentosJSON').addEventListener('click', () => {
    exportarDados('/export/agendamentos/json', 'agendamentos.json');
  });
  
  document.getElementById('btnExportarUsuariosCSV').addEventListener('click', () => {
    exportarDados('/export/usuarios/csv', 'usuarios.csv');
  });
  
  carregarEstatisticas();
}

let chartStatus = null;
let chartMensal = null;

async function carregarEstatisticas(){
  try {
    // Carrega estatísticas de agendamentos
    const agendamentosAtivos = await api.get('/agendamentos/listarAg?status=ativo&limit=1000');
    const agendamentosConcluidos = await api.get('/agendamentos/listarAg?status=concluido&limit=1000');
    const agendamentosCancelados = await api.get('/agendamentos/listarAg?status=cancelado&limit=1000');
    const todosAgendamentos = await api.get('/agendamentos/listarAg?limit=1000');
    
    // Carrega estatísticas de usuários
    const usuariosAtivos = await api.get('/usuarios/listarUser?ativo=true&limit=1000');
    const usuariosInativos = await api.get('/usuarios/listarUser?ativo=false&limit=1000');

    const ativos = agendamentosAtivos.paginacao?.total || agendamentosAtivos.agendamentos?.length || 0;
    const concluidos = agendamentosConcluidos.paginacao?.total || agendamentosConcluidos.agendamentos?.length || 0;
    const cancelados = agendamentosCancelados.paginacao?.total || agendamentosCancelados.agendamentos?.length || 0;
    const total = todosAgendamentos.paginacao?.total || todosAgendamentos.agendamentos?.length || 0;

    // Atualiza os contadores
    document.getElementById('agendamentosAtivosCount').textContent = ativos;
    document.getElementById('agendamentosConcluidosCount').textContent = concluidos;
    document.getElementById('canceladosCount').textContent = cancelados;
    document.getElementById('totalAgendamentosCount').textContent = total;
    document.getElementById('usuariosCadastradosCount').textContent = 
      usuariosAtivos.paginacao?.total || usuariosAtivos.usuarios?.length || 0;
    document.getElementById('usuariosInativosCount').textContent = 
      usuariosInativos.paginacao?.total || usuariosInativos.usuarios?.length || 0;

    // Atualiza gráficos
    atualizarGraficoStatus(ativos, concluidos, cancelados);
    atualizarGraficoMensal(todosAgendamentos.agendamentos || []);
  } catch (error) {
    console.error('Erro ao carregar estatísticas:', error);
    mostrarErro('Erro ao carregar estatísticas do dashboard');
  }
}

function atualizarGraficoStatus(ativos, concluidos, cancelados) {
  const ctx = document.getElementById('graficoStatus');
  if (!ctx) return;

  if (chartStatus) {
    chartStatus.destroy();
  }

  chartStatus = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Ativos', 'Concluídos', 'Cancelados'],
      datasets: [{
        data: [ativos, concluidos, cancelados],
        backgroundColor: [
          'rgba(13, 110, 253, 0.8)',
          'rgba(25, 135, 84, 0.8)',
          'rgba(220, 53, 69, 0.8)'
        ],
        borderColor: [
          'rgba(13, 110, 253, 1)',
          'rgba(25, 135, 84, 1)',
          'rgba(220, 53, 69, 1)'
        ],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  });
}

function atualizarGraficoMensal(agendamentos) {
  const ctx = document.getElementById('graficoMensal');
  if (!ctx) return;

  // Agrupa por mês
  const meses = {};
  agendamentos.forEach(ag => {
    if (ag.data) {
      const mes = ag.data.substring(0, 7); // YYYY-MM
      meses[mes] = (meses[mes] || 0) + 1;
    }
  });

  const labels = Object.keys(meses).sort();
  const data = labels.map(mes => meses[mes]);

  if (chartMensal) {
    chartMensal.destroy();
  }

  chartMensal = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Agendamentos',
        data: data,
        backgroundColor: 'rgba(13, 110, 253, 0.8)',
        borderColor: 'rgba(13, 110, 253, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
}

async function exportarDados(endpoint, filename) {
  try {
    const token = localStorage.getItem('authToken');
    const response = await fetch(`http://localhost:3000/api${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Erro ao exportar dados');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
    
    mostrarSucesso('Dados exportados com sucesso!');
  } catch (error) {
    console.error('Erro ao exportar:', error);
    mostrarErro('Erro ao exportar dados');
  }
}
function carregarUsuarios() {
  const main = document.getElementById('conteudoPrincipal');
  main.innerHTML = /*html*/`
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1" style="color: var(--text-primary); font-weight: 700;">Gerenciar Usuários</h2>
        <p class="text-muted mb-0">Gerencie usuários do sistema</p>
      </div>
      <button class="btn btn-modern btn-primary-modern" id="btnNovoUsuario">
        <i class="bi bi-person-plus"></i> Novo Usuário
      </button>
    </div>
    <div class="card card-modern">
      <div class="card-body-modern">
    <div id="listaUsuarios"></div>
      </div>
    </div>
  `;
  listarUsuarios();
}

// Carrega a aba "Dashboard" ao iniciar
// carregarDashboard();




//listarAgendamentos(), listarUsuarios(), e carregarEstatisticas() 

// Exemplo: listarAgendamentos()
const API_BASE = 'http://localhost:3000/api'; // Ajuste se necessário


async function listarAgendamentos() {
  try {
    const resp = await fetch(`${API_BASE}/agendamentos`);
    if (!resp.ok) {
      throw new Error(`Erro ao listar agendamentos: ${resp.status}`);
    }

    const agendamentos = await resp.json();
    const listaDiv = document.getElementById('listaAgendamentos');
    listaDiv.innerHTML = ''; // limpa antes

    agendamentos.forEach((ag) => {
      // Card de exemplo (poderia ser um <tr> de tabela, etc.)
      const card = document.createElement('div');
      card.classList.add('card', 'mb-2');
      card.innerHTML = `
        <div class="card-body">
          <h5 class="card-title">Agendamento #${ag.id}</h5>
          <p class="card-text">
            Data: <strong>${ag.data}</strong><br/>
            Hora: <strong>${ag.hora}</strong><br/>
            Status: <strong>${ag.status}</strong><br/>
            ${ag.Usuario 
              ? `Usuário: <strong>${ag.Usuario.nome}</strong> (ID: ${ag.Usuario.id})`
              : 'Usuário não encontrado'
            }
          </p>
          <button class="btn btn-warning btn-sm" onclick="editarAgendamento(${ag.id})">Editar</button>
          <button class="btn btn-danger btn-sm" onclick="excluirAgendamento(${ag.id})">Excluir</button>
        </div>
      `;
      listaDiv.appendChild(card);
    });
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
  }
}


async function listarUsuarios() {
  try {
    const listaDiv = document.getElementById('listaUsuarios');
    listaDiv.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"></div></div>';

    const dados = await api.get('/usuarios/listarUser');
    const usuarios = dados.usuarios || dados;

    listaDiv.innerHTML = '';

    if (!usuarios || usuarios.length === 0) {
      listaDiv.innerHTML = '<div class="alert alert-info">Nenhum usuário encontrado.</div>';
      return;
    }
  
    usuarios.forEach((user) => {
      const card = document.createElement('div');
      card.classList.add('card', 'mb-2');
  
      const badgeClass = user.ativo ? 'bg-success' : 'bg-secondary';
      const typeBadge = user.type === 'admin' ? '<span class="badge bg-primary ms-2">Admin</span>' : '';

      card.innerHTML = /*html */ `
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h5 class="card-title">
                ${user.nome || 'Sem nome'}
                <span class="badge ${badgeClass} ms-2">${user.ativo ? 'Ativo' : 'Inativo'}</span>
                ${typeBadge}
              </h5>
              <p class="card-text mb-1">
                <strong>E-mail:</strong> ${user.email || 'N/A'}<br/>
                <strong>Cadastrado em:</strong> ${user.criadoEm ? new Date(user.criadoEm).toLocaleDateString('pt-BR') : 'N/A'}
              </p>
            </div>
            <div>
              <button class="btn btn-warning btn-sm me-1" onclick="editarUsuario('${user._id}')">Editar</button>
              <button class="btn btn-danger btn-sm" onclick="excluirUsuario('${user._id}')">Excluir</button>
            </div>
          </div>
        </div>
      `;
  
      listaDiv.appendChild(card);
    });
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    mostrarErro('Erro ao carregar lista de usuários');
    document.getElementById('listaUsuarios').innerHTML = 
      '<div class="alert alert-danger">Erro ao carregar usuários.</div>';
  }
}