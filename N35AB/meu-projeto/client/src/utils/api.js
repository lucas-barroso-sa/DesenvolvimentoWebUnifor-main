// client/src/utils/api.js

/**
 * Utilitários para chamadas à API
 */

const API_BASE = 'http://localhost:3000/api';

// Token de autenticação (será armazenado após login)
let authToken = localStorage.getItem('authToken') || null;

export function setAuthToken(token) {
  authToken = token;
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
}

export function getAuthToken() {
  return authToken || localStorage.getItem('authToken');
}

// Função genérica para fazer requisições
async function fazerRequisicao(endpoint, opcoes = {}) {
  const url = `${API_BASE}${endpoint}`;
  const token = getAuthToken();

  const config = {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...opcoes.headers
    }
  };

  if (opcoes.body && typeof opcoes.body === 'object') {
    config.body = JSON.stringify(opcoes.body);
  }

  try {
    const resposta = await fetch(url, config);
    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || `Erro ${resposta.status}: ${resposta.statusText}`);
    }

    return dados;
  } catch (error) {
    console.error('Erro na requisição:', error);
    throw error;
  }
}

// Métodos HTTP
export const api = {
  get: (endpoint) => fazerRequisicao(endpoint, { method: 'GET' }),
  post: (endpoint, body) => fazerRequisicao(endpoint, { method: 'POST', body }),
  put: (endpoint, body) => fazerRequisicao(endpoint, { method: 'PUT', body }),
  delete: (endpoint) => fazerRequisicao(endpoint, { method: 'DELETE' })
};

