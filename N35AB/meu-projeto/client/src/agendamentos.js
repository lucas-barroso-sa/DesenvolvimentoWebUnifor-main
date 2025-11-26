// agendamentos.js
// Importa CSS e JS do Bootstrap diretamente da node_modules
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';

// Importa utilitários
import { api } from './utils/api.js';
import { validarAgendamento } from './utils/validacao.js';
import { mostrarSucesso, mostrarErro, mostrarAviso } from './utils/notifications.js';

let paginaAtual = 1;
let totalPaginas = 1;
let filtrosAtivos = {};

export function initAgendamentos() {
  const main = document.getElementById('conteudoPrincipal');

  // Injetamos um formulário acima da lista
  main.innerHTML = /*html*/`
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h2 class="mb-1" style="color: var(--text-primary); font-weight: 700; font-size: 2rem;" id="titleAgendamento">
          <i class="bi bi-calendar-event me-2" style="color: var(--primary);"></i>Agendamentos
        </h2>
        <p class="text-muted mb-0" style="font-size: 0.95rem;">Gerencie todos os agendamentos do sistema</p>
      </div>
    </div>
    
    <!-- Filtros e Busca -->
    <div class="card card-modern mb-4" style="border: 1px solid var(--border);">
      <div class="card-body-modern" style="padding: 1.5rem;">
        <div class="d-flex align-items-center mb-3">
          <div class="icon-filter-wrapper me-2">
            <i class="bi bi-funnel-fill" style="color: var(--primary); font-size: 1.25rem;"></i>
          </div>
          <h5 class="mb-0" style="font-weight: 600; color: var(--text-primary);">Filtros e Busca</h5>
        </div>
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <label for="filtroStatus" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
              <i class="bi bi-tag me-1" style="color: var(--text-secondary);"></i>Status
            </label>
            <select id="filtroStatus" class="form-control form-select-modern">
              <option value="">Todos os status</option>
              <option value="ativo">Ativo</option>
              <option value="concluido">Concluído</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          <div class="col-12 col-md-4">
            <label for="filtroData" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
              <i class="bi bi-calendar3 me-1" style="color: var(--text-secondary);"></i>Data
            </label>
            <input type="date" id="filtroData" class="form-control form-control-modern" />
          </div>
          <div class="col-12 col-md-4">
            <label for="filtroBusca" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
              <i class="bi bi-search me-1" style="color: var(--text-secondary);"></i>Buscar
            </label>
            <div class="input-group-modern">
              <input type="text" id="filtroBusca" class="form-control form-control-modern" placeholder="Nome ou serviço..." />
            </div>
          </div>
        </div>
        <div class="mt-4 d-flex gap-2">
          <button class="btn btn-modern btn-primary-modern" id="btnAplicarFiltros" style="min-width: 150px;">
            <i class="bi bi-search me-2"></i>Aplicar Filtros
          </button>
          <button class="btn btn-modern" style="background: #64748b; color: white; min-width: 120px;" id="btnLimparFiltros">
            <i class="bi bi-arrow-counterclockwise me-2"></i>Limpar
          </button>
        </div>
      </div>
    </div>

    <!-- Formulário de Agendamento -->
    <div class="card card-modern mb-4" style="border: 1px solid var(--border);">
      <div class="card-body-modern" style="padding: 1.5rem;">
        <div class="d-flex align-items-center mb-4">
          <div class="icon-add-wrapper me-2">
            <i class="bi bi-plus-circle-fill" style="color: var(--primary); font-size: 1.5rem;"></i>
          </div>
          <h5 class="mb-0" style="font-weight: 600; color: var(--text-primary);">Novo Agendamento</h5>
        </div>
        <form id="formAgendamento">
          <input type="hidden" id="agendamentoId" />
          <div class="row g-3">
            <div class="col-12 col-md-6 col-lg-3">
              <label for="nameAgendamento" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
                <i class="bi bi-person me-1" style="color: var(--text-secondary);"></i>Nome Completo
              </label>
              <input type="text" id="nameAgendamento" class="form-control form-control-modern" placeholder="Digite o nome" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-12 col-md-6 col-lg-2">
              <label for="dataAgendamento" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
                <i class="bi bi-calendar3 me-1" style="color: var(--text-secondary);"></i>Data
              </label>
              <input type="date" id="dataAgendamento" class="form-control form-control-modern" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-12 col-md-6 col-lg-2">
              <label for="horaAgendamento" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
                <i class="bi bi-clock me-1" style="color: var(--text-secondary);"></i>Hora
              </label>
              <input type="time" id="horaAgendamento" class="form-control form-control-modern" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-12 col-md-6 col-lg-2">
              <label for="statusAgendamento" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
                <i class="bi bi-tag me-1" style="color: var(--text-secondary);"></i>Status
              </label>
              <select id="statusAgendamento" class="form-control form-select-modern" required>
                <option value="ativo">Ativo</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
            <div class="col-12 col-md-6 col-lg-3">
              <label for="usuarioIdAgendamento" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
                <i class="bi bi-person-badge me-1" style="color: var(--text-secondary);"></i>ID do Usuário
              </label>
              <input type="text" id="usuarioIdAgendamento" class="form-control form-control-modern" placeholder="ID do usuário" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-12">
              <label for="servicoPrestadoAgendamento" class="form-label fw-semibold" style="color: var(--text-primary); font-size: 0.875rem;">
                <i class="bi bi-briefcase me-1" style="color: var(--text-secondary);"></i>Serviço Prestado
              </label>
              <input type="text" id="servicoPrestadoAgendamento" class="form-control form-control-modern" placeholder="Descreva o serviço a ser prestado" required />
              <div class="invalid-feedback"></div>
            </div>
          </div>
          <div class="mt-4 d-flex gap-2">
            <button type="submit" class="btn btn-modern btn-primary-modern" id="btnSalvar" style="min-width: 150px;">
              <i class="bi bi-check-circle me-2"></i>Salvar Agendamento
            </button>
            <button type="button" class="btn btn-modern" style="background: #64748b; color: white; display:none;" id="btnCancelarEdicao">
              <i class="bi bi-x-circle me-2"></i>Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Lista de Agendamentos -->
    <div class="card card-modern" style="border: 1px solid var(--border);">
      <div class="card-body-modern" style="padding: 1.5rem;">
        <div class="d-flex align-items-center mb-4">
          <div class="icon-list-wrapper me-2">
            <i class="bi bi-list-ul" style="color: var(--primary); font-size: 1.25rem;"></i>
          </div>
          <h5 class="mb-0" style="font-weight: 600; color: var(--text-primary);">Lista de Agendamentos</h5>
        </div>
        <div id="listaAgendamentos"></div>
      </div>
    </div>
    
    <!-- Paginação -->
    <nav aria-label="Paginação de agendamentos" id="paginacaoNav" style="display: none;">
      <ul class="pagination justify-content-center">
        <li class="page-item" id="btnPaginaAnterior">
          <a class="page-link" href="#" tabindex="-1">Anterior</a>
        </li>
        <li class="page-item disabled">
          <span class="page-link" id="infoPagina">Página 1 de 1</span>
        </li>
        <li class="page-item" id="btnPaginaProxima">
          <a class="page-link" href="#">Próxima</a>
        </li>
      </ul>
    </nav>
  `;

  // Listeners
  document.getElementById('formAgendamento').addEventListener('submit', salvarAgendamento);
  document.getElementById('btnCancelarEdicao').addEventListener('click', cancelarEdicao);
  document.getElementById('btnAplicarFiltros').addEventListener('click', aplicarFiltros);
  document.getElementById('btnLimparFiltros').addEventListener('click', limparFiltros);
  
  // Enter na busca
  document.getElementById('filtroBusca').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') aplicarFiltros();
  });

  listarAgendamentos();
}

async function listarAgendamentos() {
  try {
    const listaDiv = document.getElementById('listaAgendamentos');
    listaDiv.innerHTML = '<div class="text-center"><div class="spinner-border" role="status"></div></div>';

    // Monta query string com filtros e paginação
    const params = new URLSearchParams({
      page: paginaAtual,
      limit: 10,
      ...filtrosAtivos
    });

    const dados = await api.get(`/agendamentos/listarAg?${params.toString()}`);

    if (!dados.agendamentos || dados.agendamentos.length === 0) {
      listaDiv.innerHTML = `
        <div class="text-center py-5">
          <i class="bi bi-inbox" style="font-size: 3rem; color: var(--text-muted);"></i>
          <p class="mt-3 text-muted" style="font-size: 1rem;">Nenhum agendamento encontrado</p>
        </div>
      `;
      document.getElementById('paginacaoNav').style.display = 'none';
      return;
    }

    listaDiv.innerHTML = '';
    
    dados.agendamentos.forEach((ag) => {
      const card = document.createElement('div');
      card.classList.add('agendamento-card');
      
      const badgeClass = {
        'ativo': 'badge-ativo',
        'concluido': 'badge-concluido',
        'cancelado': 'badge-cancelado'
      }[ag.status] || 'badge-secondary';

      const statusIcon = {
        'ativo': 'bi-clock-history',
        'concluido': 'bi-check-circle-fill',
        'cancelado': 'bi-x-circle-fill'
      }[ag.status] || 'bi-circle';

      const statusColor = {
        'ativo': '#10b981',
        'concluido': '#3b82f6',
        'cancelado': '#ef4444'
      }[ag.status] || '#64748b';

      card.innerHTML = `
        <div class="agendamento-card-content">
          <div class="agendamento-header">
            <div class="agendamento-title-section">
              <h6 class="agendamento-name">${ag.name || 'Agendamento sem nome'}</h6>
              <span class="badge-status ${badgeClass}" style="background: ${statusColor}15; color: ${statusColor}; border: 1px solid ${statusColor}40;">
                <i class="bi ${statusIcon} me-1"></i>${ag.status.charAt(0).toUpperCase() + ag.status.slice(1)}
              </span>
            </div>
            <div class="agendamento-actions">
              <button class="btn-action btn-edit" onclick="window.editarAgendamento('${ag._id}')" title="Editar">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn-action btn-delete" onclick="window.excluirAgendamento('${ag._id}')" title="Excluir">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
          <div class="agendamento-details">
            <div class="detail-item">
              <i class="bi bi-calendar3 detail-icon"></i>
              <div>
                <span class="detail-label">Data</span>
                <span class="detail-value">${ag.data ? new Date(ag.data + 'T00:00:00').toLocaleDateString('pt-BR') : 'N/A'}</span>
              </div>
            </div>
            <div class="detail-item">
              <i class="bi bi-clock detail-icon"></i>
              <div>
                <span class="detail-label">Hora</span>
                <span class="detail-value">${ag.hora || 'N/A'}</span>
              </div>
            </div>
            <div class="detail-item">
              <i class="bi bi-briefcase detail-icon"></i>
              <div>
                <span class="detail-label">Serviço</span>
                <span class="detail-value">${ag.servicoPrestado || 'N/A'}</span>
              </div>
            </div>
            <div class="detail-item">
              <i class="bi bi-person-badge detail-icon"></i>
              <div>
                <span class="detail-label">ID Usuário</span>
                <span class="detail-value">${ag.usuarioId || 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      `;
      listaDiv.appendChild(card);
    });

    // Atualiza paginação
    atualizarPaginacao(dados.paginacao);

  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
    mostrarErro(error.message || 'Erro ao carregar agendamentos');
    document.getElementById('listaAgendamentos').innerHTML = 
      '<div class="alert alert-danger">Erro ao carregar agendamentos. Verifique sua conexão.</div>';
  }
}

function atualizarPaginacao(paginacao) {
  if (!paginacao) return;

  paginaAtual = paginacao.pagina;
  totalPaginas = paginacao.totalPaginas;

  const nav = document.getElementById('paginacaoNav');
  const infoPagina = document.getElementById('infoPagina');
  const btnAnterior = document.getElementById('btnPaginaAnterior');
  const btnProxima = document.getElementById('btnPaginaProxima');

  if (totalPaginas <= 1) {
    nav.style.display = 'none';
    return;
  }

  nav.style.display = 'block';
  infoPagina.textContent = `Página ${paginaAtual} de ${totalPaginas}`;

  btnAnterior.classList.toggle('disabled', paginaAtual === 1);
  btnProxima.classList.toggle('disabled', paginaAtual === totalPaginas);

  btnAnterior.onclick = (e) => {
    e.preventDefault();
    if (paginaAtual > 1) {
      paginaAtual--;
      listarAgendamentos();
    }
  };

  btnProxima.onclick = (e) => {
    e.preventDefault();
    if (paginaAtual < totalPaginas) {
      paginaAtual++;
      listarAgendamentos();
    }
  };
}

function aplicarFiltros() {
  filtrosAtivos = {};
  
  const status = document.getElementById('filtroStatus').value;
  const data = document.getElementById('filtroData').value;
  const busca = document.getElementById('filtroBusca').value.trim();

  if (status) filtrosAtivos.status = status;
  if (data) filtrosAtivos.data = data;
  if (busca) filtrosAtivos.search = busca;

  paginaAtual = 1;
  listarAgendamentos();
}

function limparFiltros() {
  document.getElementById('filtroStatus').value = '';
  document.getElementById('filtroData').value = '';
  document.getElementById('filtroBusca').value = '';
  filtrosAtivos = {};
  paginaAtual = 1;
  listarAgendamentos();
}

async function salvarAgendamento(event) {
  event.preventDefault();

  const agendamentoId = document.getElementById('agendamentoId').value;
  const dados = {
    name: document.getElementById('nameAgendamento').value.trim(),
    data: document.getElementById('dataAgendamento').value,
    hora: document.getElementById('horaAgendamento').value,
    status: document.getElementById('statusAgendamento').value,
    usuarioId: document.getElementById('usuarioIdAgendamento').value.trim(),
    servicoPrestado: document.getElementById('servicoPrestadoAgendamento').value.trim()
  };

  // Validação
  const validacao = validarAgendamento(dados);
  if (!validacao.valido) {
    mostrarErro(validacao.erros.join(', '));
    return;
  }

  try {
    if (agendamentoId) {
      // Edição
      await api.put(`/agendamentos/${agendamentoId}`, dados);
      mostrarSucesso('Agendamento atualizado com sucesso!');
    } else {
      // Novo
      await api.post('/agendamentos/criarAg', dados);
      mostrarSucesso('Agendamento criado com sucesso!');
    }

    limparFormulario();
    listarAgendamentos();
  } catch (error) {
    console.error('Erro ao salvar agendamento:', error);
    mostrarErro(error.message || 'Erro ao salvar agendamento');
  }
}

async function carregarParaEdicao(id) {
  try {
    const ag = await api.get(`/agendamentos/listaId/${id}`);
    
    document.getElementById('agendamentoId').value = ag._id;
    document.getElementById('nameAgendamento').value = ag.name || '';
    document.getElementById('dataAgendamento').value = ag.data || '';
    document.getElementById('horaAgendamento').value = ag.hora || '';
    document.getElementById('statusAgendamento').value = ag.status || 'ativo';
    document.getElementById('usuarioIdAgendamento').value = ag.usuarioId || '';
    document.getElementById('servicoPrestadoAgendamento').value = ag.servicoPrestado || '';

    document.getElementById('btnCancelarEdicao').style.display = 'inline-block';
    document.getElementById('titleAgendamento').scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    console.error('Erro ao carregar agendamento:', error);
    mostrarErro('Erro ao carregar agendamento para edição');
  }
}

async function excluirAgendamento(id) {
  if (!confirm(`Deseja excluir este agendamento?`)) return;

  try {
    await api.delete(`/agendamentos/excluirAg/${id}`);
    mostrarSucesso('Agendamento excluído com sucesso!');
    listarAgendamentos();
    limparFormulario();
  } catch (error) {
    console.error('Erro ao excluir agendamento:', error);
    mostrarErro(error.message || 'Erro ao excluir agendamento');
  }
}

function cancelarEdicao() {
  limparFormulario();
}

function limparFormulario() {
  document.getElementById('agendamentoId').value = '';
  document.getElementById('nameAgendamento').value = '';
  document.getElementById('dataAgendamento').value = '';
  document.getElementById('horaAgendamento').value = '';
  document.getElementById('statusAgendamento').value = 'ativo';
  document.getElementById('usuarioIdAgendamento').value = '';
  document.getElementById('servicoPrestadoAgendamento').value = '';

  document.getElementById('btnCancelarEdicao').style.display = 'none';
}

// Exporta funções para uso global (onclick)
window.editarAgendamento = carregarParaEdicao;
window.excluirAgendamento = excluirAgendamento;
