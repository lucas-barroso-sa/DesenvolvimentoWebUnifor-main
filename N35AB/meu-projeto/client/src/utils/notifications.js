// client/src/utils/notifications.js

/**
 * Sistema de notificações para feedback ao usuário
 */

// Cria e exibe uma notificação
export function mostrarNotificacao(mensagem, tipo = 'info', duracao = 5000) {
  // Remove notificações anteriores
  const notificacoesExistentes = document.querySelectorAll('.notificacao-toast');
  notificacoesExistentes.forEach(n => n.remove());

  // Cria o elemento da notificação
  const notificacao = document.createElement('div');
  notificacao.className = `notificacao-toast alert alert-${tipo} alert-dismissible fade show`;
  notificacao.setAttribute('role', 'alert');
  notificacao.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    min-width: 300px;
    max-width: 500px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  `;

  // Ícones baseados no tipo
  const icones = {
    success: '✓',
    danger: '✕',
    warning: '⚠',
    info: 'ℹ'
  };

  notificacao.innerHTML = `
    <strong>${icones[tipo] || ''}</strong> ${mensagem}
    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;

  // Adiciona ao body
  document.body.appendChild(notificacao);

  // Remove automaticamente após a duração
  setTimeout(() => {
    if (notificacao.parentNode) {
      notificacao.classList.remove('show');
      setTimeout(() => notificacao.remove(), 300);
    }
  }, duracao);
}

// Funções auxiliares para cada tipo
export function mostrarSucesso(mensagem, duracao) {
  mostrarNotificacao(mensagem, 'success', duracao);
}

export function mostrarErro(mensagem, duracao) {
  mostrarNotificacao(mensagem, 'danger', duracao);
}

export function mostrarAviso(mensagem, duracao) {
  mostrarNotificacao(mensagem, 'warning', duracao);
}

export function mostrarInfo(mensagem, duracao) {
  mostrarNotificacao(mensagem, 'info', duracao);
}

