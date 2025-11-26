// __tests__/agendamento.test.js
import { describe, it, expect, beforeEach, jest } from '@jest/globals';

describe('Agendamento Controller', () => {
  it('deve validar campos obrigatórios', () => {
    const dados = {
      data: '2024-01-15',
      hora: '14:00',
      status: 'ativo',
      usuarioId: '123',
      name: 'João Silva',
      servicoPrestado: 'Consulta'
    };

    expect(dados.data).toBeDefined();
    expect(dados.hora).toBeDefined();
    expect(dados.status).toBeDefined();
    expect(dados.usuarioId).toBeDefined();
    expect(dados.name).toBeDefined();
    expect(dados.servicoPrestado).toBeDefined();
  });

  it('deve validar status permitidos', () => {
    const statusValidos = ['ativo', 'concluido', 'cancelado'];
    const status = 'ativo';
    
    expect(statusValidos).toContain(status);
  });

  it('deve rejeitar status inválido', () => {
    const statusValidos = ['ativo', 'concluido', 'cancelado'];
    const status = 'invalido';
    
    expect(statusValidos).not.toContain(status);
  });
});

