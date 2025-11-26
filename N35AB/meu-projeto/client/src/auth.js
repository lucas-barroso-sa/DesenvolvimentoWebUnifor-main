// client/src/auth.js
import { api, setAuthToken } from './utils/api.js';
import { mostrarSucesso, mostrarErro } from './utils/notifications.js';
import { validarUsuario } from './utils/validacao.js';

let usuarioAtual = null;

export function getUsuarioAtual() {
  return usuarioAtual || JSON.parse(localStorage.getItem('usuario') || 'null');
}

export function setUsuarioAtual(usuario) {
  usuarioAtual = usuario;
  if (usuario) {
    localStorage.setItem('usuario', JSON.stringify(usuario));
  } else {
    localStorage.removeItem('usuario');
  }
}

export function isAutenticado() {
  const token = localStorage.getItem('authToken');
  return !!token;
}

export function logout() {
  setAuthToken(null);
  setUsuarioAtual(null);
  mostrarSucesso('Logout realizado com sucesso!');
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}

export async function login(email, senha) {
  try {
    const dados = await api.post('/usuarios/login', { email, password: senha });
    
    setAuthToken(dados.token);
    setUsuarioAtual(dados.user);
    
    mostrarSucesso(`Bem-vindo, ${dados.user.name}!`);
    
    // Recarrega aplicação após login bem-sucedido
    setTimeout(() => {
      window.location.reload();
    }, 1000);
    
    return dados;
  } catch (error) {
    mostrarErro(error.message || 'Erro ao fazer login');
    throw error;
  }
}

export async function registrar(nome, email, senha) {
  try {
    const validacao = validarUsuario({ nome, email, senha });
    if (!validacao.valido) {
      mostrarErro(validacao.erros.join(', '));
      return;
    }

    await api.post('/usuarios/registrar', { nome, email, senha });
    mostrarSucesso('Usuário registrado com sucesso! Faça login.');
    return true;
  } catch (error) {
    mostrarErro(error.message || 'Erro ao registrar usuário');
    throw error;
  }
}

export function mostrarTelaLogin() {
  const app = document.getElementById('app');
  app.innerHTML = /*html*/`
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <i class="bi bi-calendar-check-fill login-icon"></i>
          <h1 class="login-title">Sistema de Agendamentos</h1>
          <p class="login-subtitle">Gerencie seus agendamentos de forma eficiente</p>
        </div>
        
        <div class="login-tabs">
          <button class="tab-btn active" id="tabLogin">Login</button>
          <button class="tab-btn" id="tabRegistro">Registrar</button>
        </div>

        <!-- Formulário de Login -->
        <form id="formLogin" class="login-form active">
          <div class="form-group">
            <label for="loginEmail">
              <i class="bi bi-envelope me-2"></i>E-mail
            </label>
            <input 
              type="email" 
              id="loginEmail" 
              class="form-control" 
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="loginSenha">
              <i class="bi bi-lock me-2"></i>Senha
            </label>
            <input 
              type="password" 
              id="loginSenha" 
              class="form-control" 
              placeholder="••••••••"
              required
            />
          </div>
          
          <button type="submit" class="btn btn-primary btn-lg w-100">
            <i class="bi bi-box-arrow-in-right me-2"></i>Entrar
          </button>
        </form>

        <!-- Formulário de Registro -->
        <form id="formRegistro" class="login-form">
          <div class="form-group">
            <label for="registroNome">
              <i class="bi bi-person me-2"></i>Nome
            </label>
            <input 
              type="text" 
              id="registroNome" 
              class="form-control" 
              placeholder="Seu nome completo"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="registroEmail">
              <i class="bi bi-envelope me-2"></i>E-mail
            </label>
            <input 
              type="email" 
              id="registroEmail" 
              class="form-control" 
              placeholder="seu@email.com"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="registroSenha">
              <i class="bi bi-lock me-2"></i>Senha
            </label>
            <input 
              type="password" 
              id="registroSenha" 
              class="form-control" 
              placeholder="Mínimo 6 caracteres"
              required
              minlength="6"
            />
          </div>
          
          <button type="submit" class="btn btn-success btn-lg w-100">
            <i class="bi bi-person-plus me-2"></i>Criar Conta
          </button>
        </form>
      </div>
    </div>
  `;

  // Event listeners
  document.getElementById('tabLogin').addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.login-form').forEach(form => form.classList.remove('active'));
    document.getElementById('tabLogin').classList.add('active');
    document.getElementById('formLogin').classList.add('active');
  });

  document.getElementById('tabRegistro').addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.login-form').forEach(form => form.classList.remove('active'));
    document.getElementById('tabRegistro').classList.add('active');
    document.getElementById('formRegistro').classList.add('active');
  });

  document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const senha = document.getElementById('loginSenha').value;
    
    try {
      await login(email, senha);
      // A função login já recarrega a página
    } catch (error) {
      // Erro já mostrado na função login
    }
  });

  document.getElementById('formRegistro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nome = document.getElementById('registroNome').value;
    const email = document.getElementById('registroEmail').value;
    const senha = document.getElementById('registroSenha').value;
    
    try {
      await registrar(nome, email, senha);
      // Muda para aba de login após registro
      document.getElementById('tabLogin').click();
      document.getElementById('loginEmail').value = email;
    } catch (error) {
      // Erro já mostrado na função registrar
    }
  });
}

export function carregarAplicacao() {
  if (!isAutenticado()) {
    mostrarTelaLogin();
    return;
  }

  // O dashboard.js será carregado pelo main.js quando autenticado
  // Esta função apenas mostra login se não autenticado
}

