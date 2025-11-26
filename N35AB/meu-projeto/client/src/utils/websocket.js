// client/src/utils/websocket.js
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';

let socket = null;

export function connectWebSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('✅ Conectado ao WebSocket');
      // Entra na sala do dashboard
      socket.emit('join-room', 'dashboard');
    });

    socket.on('disconnect', () => {
      console.log('❌ Desconectado do WebSocket');
    });

    socket.on('connect_error', (error) => {
      console.error('Erro de conexão WebSocket:', error);
    });
  }

  return socket;
}

export function disconnectWebSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket() {
  return socket || connectWebSocket();
}

// Event listeners helpers
export function onAgendamentoCriado(callback) {
  const s = getSocket();
  s.on('agendamento:criado', callback);
  return () => s.off('agendamento:criado', callback);
}

export function onAgendamentoDeletado(callback) {
  const s = getSocket();
  s.on('agendamento:deletado', callback);
  return () => s.off('agendamento:deletado', callback);
}

export function onEstatisticasAtualizar(callback) {
  const s = getSocket();
  s.on('estatisticas:atualizar', callback);
  return () => s.off('estatisticas:atualizar', callback);
}

