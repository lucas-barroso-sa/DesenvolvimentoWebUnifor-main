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
    <h2 id="titleAgendamento">Agendamentos do Sistema</h2>
    
    <!-- Filtros e Busca -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Filtros e Busca</h5>
        <div class="row g-2">
          <div class="col-md-4">
            <label for="filtroStatus" class="form-label">Status</label>
            <select id="filtroStatus" class="form-select">
              <option value="">Todos</option>
              <option value="ativo">Ativo</option>
              <option value="concluido">Concluído</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          <div class="col-md-4">
            <label for="filtroData" class="form-label">Data</label>
            <input type="date" id="filtroData" class="form-control" />
          </div>
          <div class="col-md-4">
            <label for="filtroBusca" class="form-label">Buscar</label>
            <input type="text" id="filtroBusca" class="form-control" placeholder="Nome ou serviço..." />
          </div>
        </div>
        <div class="mt-2">
          <button class="btn btn-primary" id="btnAplicarFiltros">Aplicar Filtros</button>
          <button class="btn btn-secondary" id="btnLimparFiltros">Limpar</button>
        </div>
      </div>
    </div>

    <!-- Formulário de Agendamento -->
    <div class="card mb-3">
      <div class="card-body">
        <h5 class="card-title">Novo Agendamento</h5>
        <form id="formAgendamento">
          <input type="hidden" id="agendamentoId" />
          <div class="row g-2">
            <div class="col-md-3">
              <label for="nameAgendamento" class="form-label">Nome</label>
              <input type="text" id="nameAgendamento" class="form-control" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-3">
              <label for="dataAgendamento" class="form-label">Data</label>
              <input type="date" id="dataAgendamento" class="form-control" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-3">
              <label for="horaAgendamento" class="form-label">Hora</label>
              <input type="time" id="horaAgendamento" class="form-control" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-3">
              <label for="statusAgendamento" class="form-label">Status</label>
              <select id="statusAgendamento" class="form-select" required>
                <option value="ativo">Ativo</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
            <div class="col-md-3">
              <label for="usuarioIdAgendamento" class="form-label">Usuário (ID)</label>
              <input type="text" id="usuarioIdAgendamento" class="form-control" required />
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-9">
              <label for="servicoPrestadoAgendamento" class="form-label">Serviço Prestado</label>
              <input type="text" id="servicoPrestadoAgendamento" class="form-control" required />
              <div class="invalid-feedback"></div>
            </div>
          </div>
          <div class="mt-3">
            <button type="submit" class="btn btn-primary" id="btnSalvar">Salvar</button>
            <button type="button" class="btn btn-secondary" id="btnCancelarEdicao" style="display:none;">Cancelar Edição</button>
          </div>
        </form>
      </div>
    </div>
    
    <hr/>
    
    <!-- Lista de Agendamentos -->
    <div id="listaAgendamentos"></div>
    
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
      listaDiv.innerHTML = '<div class="alert alert-info">Nenhum agendamento encontrado.</div>';
      document.getElementById('paginacaoNav').style.display = 'none';
      return;
    }

    listaDiv.innerHTML = '';
    
    dados.agendamentos.forEach((ag) => {
      const card = document.createElement('div');
      card.classList.add('card', 'mb-2');
      
      const badgeClass = {
        'ativo': 'bg-success',
        'concluido': 'bg-info',
        'cancelado': 'bg-danger'
      }[ag.status] || 'bg-secondary';

      card.innerHTML = `
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start">
            <div>
              <h5 class="card-title">
                Agendamento #${ag._id?.substring(0, 8) || 'N/A'}
                <span class="badge ${badgeClass} ms-2">${ag.status}</span>
              </h5>
              <p class="card-text mb-1">
                <strong>Nome:</strong> ${ag.name || 'N/A'}<br/>
                <strong>Data:</strong> ${ag.data || 'N/A'}<br/>
                <strong>Hora:</strong> ${ag.hora || 'N/A'}<br/>
                <strong>Serviço:</strong> ${ag.servicoPrestado || 'N/A'}<br/>
                <strong>Usuário ID:</strong> ${ag.usuarioId || 'N/A'}
              </p>
            </div>
            <div>
              <button class="btn btn-warning btn-sm me-1" onclick="window.editarAgendamento('${ag._id}')">Editar</button>
              <button class="btn btn-danger btn-sm" onclick="window.excluirAgendamento('${ag._id}')">Excluir</button>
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
