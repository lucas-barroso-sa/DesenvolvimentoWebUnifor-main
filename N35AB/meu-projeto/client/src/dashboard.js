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

// Exemplo de layout (bootstrap) no main.js
const root = document.getElementById('app');

root.innerHTML = /*html*/`
<nav class="navbar navbar-expand-lg navbar-dark bg-dark">
  <a class="navbar-brand ms-3" href="#">Sistema de Agendamentos</a>
  <button 
    class="navbar-toggler" 
    type="button" 
    data-bs-toggle="collapse" 
    data-bs-target="#navbarNav"
  >
    <span class="navbar-toggler-icon"></span>
  </button>
  <div class="collapse navbar-collapse ms-3" id="navbarNav">
    <ul class="navbar-nav">
      <li class="nav-item"><a class="nav-link" href="#" id="linkDashboard">Dashboard</a></li>
      <li class="nav-item"><a class="nav-link" href="#" id="linkAgendamentos">Agendamentos</a></li>
      <li class="nav-item"><a class="nav-link" href="#" id="linkUsuarios">Usuários</a></li>
    </ul>
  </div>
</nav>

<div class="container-fluid">
  <div class="row">
    <!-- Se quisermos sidebar fixa, outro approach -->
    <main class="col p-4" id="conteudoPrincipal">
      <!-- Aqui vamos injetar telas específicas -->
      <h2>Bem-vindo ao Dashboard</h2>
      <p>Selecione uma das opções no menu.</p>
    </main>
  </div>
</div>
`;

const linkDashboard = document.getElementById('linkDashboard');
const linkAgendamentos = document.getElementById('linkAgendamentos');
const linkUsuarios = document.getElementById('linkUsuarios');

linkDashboard.addEventListener('click', (e) => {
  e.preventDefault();
  carregarDashboard();
});

linkAgendamentos.addEventListener('click', (e) => {
  e.preventDefault();
  initAgendamentos(); 

});

linkUsuarios.addEventListener('click', (e) => {
  e.preventDefault();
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
    <h2>Dashboard do Agendamento</h2>
    <div class="row g-3">
      <!-- Responsivo: col-12 em mobile, col-md-6 em tablet, col-lg-4 em desktop -->
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card text-bg-info mb-3 h-100">
          <div class="card-header d-flex align-items-center">
            <i class="bi bi-calendar-check me-2"></i>
            Agendamentos Ativos
          </div>
          <div class="card-body">
            <h3 class="card-title mb-0" id="agendamentosAtivosCount">0</h3>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card text-bg-success mb-3 h-100">
          <div class="card-header d-flex align-items-center">
            <i class="bi bi-check-circle me-2"></i>
            Concluídos
          </div>
          <div class="card-body">
            <h3 class="card-title mb-0" id="agendamentosConcluidosCount">0</h3>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card text-bg-danger mb-3 h-100">
          <div class="card-header d-flex align-items-center">
            <i class="bi bi-x-circle me-2"></i>
            Agendamentos Cancelados
          </div>
          <div class="card-body">
            <h3 class="card-title mb-0" id="canceladosCount">0</h3>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card text-bg-warning mb-3 h-100">
          <div class="card-header d-flex align-items-center">
            <i class="bi bi-people me-2"></i>
            Usuários Cadastrados
          </div>
          <div class="card-body">
            <h3 class="card-title mb-0" id="usuariosCadastradosCount">0</h3>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card text-bg-primary mb-3 h-100">
          <div class="card-header d-flex align-items-center">
            <i class="bi bi-person-x me-2"></i>
            Usuários Inativos
          </div>
          <div class="card-body">
            <h3 class="card-title mb-0" id="usuariosInativosCount">0</h3>
          </div>
        </div>
      </div>
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card text-bg-secondary mb-3 h-100">
          <div class="card-header d-flex align-items-center">
            <i class="bi bi-calendar3 me-2"></i>
            Total de Agendamentos
          </div>
          <div class="card-body">
            <h3 class="card-title mb-0" id="totalAgendamentosCount">0</h3>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Gráficos -->
    <div class="row g-3 mt-3">
      <div class="col-12 col-lg-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Agendamentos por Status</h5>
          </div>
          <div class="card-body">
            <canvas id="graficoStatus"></canvas>
          </div>
        </div>
      </div>
      <div class="col-12 col-lg-6">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Agendamentos por Mês</h5>
          </div>
          <div class="card-body">
            <canvas id="graficoMensal"></canvas>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Botões de Exportação -->
    <div class="row g-3 mt-3">
      <div class="col-12">
        <div class="card">
          <div class="card-header">
            <h5 class="mb-0">Exportar Dados</h5>
          </div>
          <div class="card-body">
            <button class="btn btn-success me-2" id="btnExportarAgendamentosCSV">
              <i class="bi bi-file-earmark-spreadsheet me-1"></i>Exportar Agendamentos (CSV)
            </button>
            <button class="btn btn-info me-2" id="btnExportarAgendamentosJSON">
              <i class="bi bi-file-earmark-code me-1"></i>Exportar Agendamentos (JSON)
            </button>
            <button class="btn btn-warning" id="btnExportarUsuariosCSV">
              <i class="bi bi-file-earmark-spreadsheet me-1"></i>Exportar Usuários (CSV)
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  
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
  main.innerHTML = `
    <h2>Gerenciar Usuários</h2>
    <div class="mb-3">
      <button class="btn btn-success" id="btnNovoUsuario">
        <i class="bi bi-person-plus me-1"></i>Novo Usuário
      </button>
    </div>
    <div id="listaUsuarios"></div>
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