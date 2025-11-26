// server/controllers/AgendamentoController.js
import Agendamento from '../models/Agendamento.js';

// const agendamentos = [
//   { id: 1, data: '2023-11-10', hora: '14:00', status: 'ativo', usuarioId: 10 },
//   { id: 2, data: '2023-11-12', hora: '09:00', status: 'concluido', usuarioId: 11 },
//   { id: 3, data: '2023-11-15', hora: '16:30', status: 'ativo', usuarioId: 12 },
// ];

export const listarAgendamentos = async (req, res) => {
  try {
    // Suporte a paginação
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Suporte a filtros
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.usuarioId) filter.usuarioId = req.query.usuarioId;
    if (req.query.data) filter.data = req.query.data;

    // Suporte a busca
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { servicoPrestado: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const agendamentos = await Agendamento.find(filter)
      .limit(limit)
      .skip(skip)
      .sort({ data: -1, hora: -1 });

    const total = await Agendamento.countDocuments(filter);

    res.json({
      agendamentos,
      paginacao: {
        pagina: page,
        limite: limit,
        total,
        totalPaginas: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
    res.status(500).json({ 
      erro: 'Erro ao listar agendamentos', 
      detalhes: error.message 
    });
  }
};

export const criarAgendamento = async (req, res) => {
  try {
    const { data, hora, status, usuarioId, name, servicoPrestado } = req.body;

    // Validações
    if (!data || !hora || !status || !usuarioId || !name || !servicoPrestado) {
      return res.status(400).json({ 
        erro: 'Todos os campos são obrigatórios',
        campos: { data, hora, status, usuarioId, name, servicoPrestado }
      });
    }

    // Validação de status
    const statusValidos = ['ativo', 'concluido', 'cancelado'];
    if (!statusValidos.includes(status)) {
      return res.status(400).json({ 
        erro: 'Status inválido',
        statusValidos 
      });
    }

    const novo = new Agendamento({ 
      data, 
      hora, 
      status, 
      usuarioId, 
      name, 
      servicoPrestado 
    });
    
    await novo.save();
    
    // Emite evento WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('agendamento:criado', novo);
      io.to('dashboard').emit('estatisticas:atualizar');
    }
    
    res.status(201).json({ 
      mensagem: 'Agendamento criado com sucesso',
      agendamento: novo 
    });
  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        erro: 'Já existe um agendamento para este usuário' 
      });
    }
    
    res.status(500).json({ 
      erro: 'Erro ao criar agendamento', 
      detalhes: error.message 
    });
  }
};

// "data": "2023-11-10",
// "hora": "14:00",
// "status": "ativo",
// "usuarioId": "1023"


export const obterAgendamento = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || id.length !== 24) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    const ag = await Agendamento.findById(id);
    
    if (!ag) {
      return res.status(404).json({ erro: 'Agendamento não encontrado com esse ID' });
    }
    
    res.json(ag);
  } catch (error) {
    console.error('Erro ao obter agendamento:', error);
    res.status(500).json({ 
      erro: 'Erro no servidor', 
      detalhes: error.message 
    });
  }
};

export const listarparametros = async (req, res) => {
  try {
    res.json({ 
      parametros: req.query,
      mensagem: 'Parâmetros recebidos com sucesso'
    });
  } catch (error) {
    console.error('Erro ao listar parâmetros:', error);
    res.status(500).json({ 
      erro: 'Erro ao processar parâmetros', 
      detalhes: error.message 
    });
  }
}

export const atualizarAgendamento = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, data, hora, status, usuarioId, servicoPrestado } = req.body;

    if (!id || id.length !== 24) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    // Validação de status se fornecido
    if (status) {
      const statusValidos = ['ativo', 'concluido', 'cancelado'];
      if (!statusValidos.includes(status)) {
        return res.status(400).json({ 
          erro: 'Status inválido',
          statusValidos 
        });
      }
    }

    const ag = await Agendamento.findByIdAndUpdate(
      id, 
      { name, data, hora, status, usuarioId, servicoPrestado }, 
      { new: true, runValidators: true }
    );

    if (!ag) {
      return res.status(404).json({ erro: 'Agendamento não encontrado' });
    }

    res.json({ 
      mensagem: 'Agendamento atualizado com sucesso',
      agendamento: ag 
    });
  } catch (error) {
    console.error('Erro ao atualizar agendamento:', error);
    res.status(500).json({ 
      erro: 'Erro ao atualizar agendamento', 
      detalhes: error.message 
    });
  }
};

export const deletarAgendamento = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || id.length !== 24) {
      return res.status(400).json({ erro: 'ID inválido' });
    }

    const ag = await Agendamento.findByIdAndDelete(id);

    if (!ag) {
      return res.status(404).json({ erro: 'Agendamento não encontrado' });
    }

    // Emite evento WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('agendamento:deletado', { id: req.params.id });
      io.to('dashboard').emit('estatisticas:atualizar');
    }

    res.status(200).json({ 
      mensagem: 'Agendamento deletado com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao deletar agendamento:', error);
    res.status(500).json({ 
      erro: 'Erro ao deletar agendamento', 
      detalhes: error.message 
    });
  }
};

