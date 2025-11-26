// client/src/utils/validacao.js

/**
 * Funções de validação para formulários
 */

export function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

export function validarSenha(senha) {
  if (!senha) {
    return { valido: false, mensagem: 'Senha é obrigatória' };
  }
  if (senha.length < 6) {
    return { valido: false, mensagem: 'Senha deve ter no mínimo 6 caracteres' };
  }
  return { valido: true };
}

export function validarNome(nome) {
  if (!nome || nome.trim().length === 0) {
    return { valido: false, mensagem: 'Nome é obrigatório' };
  }
  if (nome.trim().length < 3) {
    return { valido: false, mensagem: 'Nome deve ter no mínimo 3 caracteres' };
  }
  return { valido: true };
}

export function validarData(data) {
  if (!data) {
    return { valido: false, mensagem: 'Data é obrigatória' };
  }
  const dataObj = new Date(data);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  
  if (dataObj < hoje) {
    return { valido: false, mensagem: 'Data não pode ser no passado' };
  }
  return { valido: true };
}

export function validarHora(hora) {
  if (!hora) {
    return { valido: false, mensagem: 'Hora é obrigatória' };
  }
  return { valido: true };
}

export function validarCampoObrigatorio(valor, nomeCampo) {
  if (!valor || (typeof valor === 'string' && valor.trim().length === 0)) {
    return { valido: false, mensagem: `${nomeCampo} é obrigatório` };
  }
  return { valido: true };
}

// Validação completa de formulário de agendamento
export function validarAgendamento(dados) {
  const erros = [];

  const validacaoNome = validarNome(dados.name);
  if (!validacaoNome.valido) erros.push(validacaoNome.mensagem);

  const validacaoData = validarData(dados.data);
  if (!validacaoData.valido) erros.push(validacaoData.mensagem);

  const validacaoHora = validarHora(dados.hora);
  if (!validacaoHora.valido) erros.push(validacaoHora.mensagem);

  if (!dados.status) {
    erros.push('Status é obrigatório');
  }

  if (!dados.usuarioId) {
    erros.push('ID do usuário é obrigatório');
  }

  if (!dados.servicoPrestado || dados.servicoPrestado.trim().length === 0) {
    erros.push('Serviço prestado é obrigatório');
  }

  return {
    valido: erros.length === 0,
    erros
  };
}

// Validação completa de formulário de usuário
export function validarUsuario(dados) {
  const erros = [];

  const validacaoNome = validarNome(dados.nome);
  if (!validacaoNome.valido) erros.push(validacaoNome.mensagem);

  if (!validarEmail(dados.email)) {
    erros.push('E-mail inválido');
  }

  const validacaoSenha = validarSenha(dados.senha);
  if (!validacaoSenha.valido) erros.push(validacaoSenha.mensagem);

  return {
    valido: erros.length === 0,
    erros
  };
}

