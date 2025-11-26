// server/controllers/exportController.js
import Agendamento from '../models/Agendamento.js';
import Users from '../models/Users.js';

export const exportarAgendamentosCSV = async (req, res) => {
  try {
    const agendamentos = await Agendamento.find().lean();
    
    // Cabeçalho CSV
    const headers = ['ID', 'Nome', 'Data', 'Hora', 'Status', 'Usuário ID', 'Serviço Prestado'];
    const csvRows = [headers.join(',')];

    // Dados
    agendamentos.forEach(ag => {
      const row = [
        ag._id,
        `"${ag.name || ''}"`,
        ag.data || '',
        ag.hora || '',
        ag.status || '',
        ag.usuarioId || '',
        `"${ag.servicoPrestado || ''}"`
      ];
      csvRows.push(row.join(','));
    });

    const csv = csvRows.join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=agendamentos.csv');
    res.send('\ufeff' + csv); // BOM para Excel
  } catch (error) {
    console.error('Erro ao exportar CSV:', error);
    res.status(500).json({ erro: 'Erro ao exportar dados', detalhes: error.message });
  }
};

export const exportarAgendamentosJSON = async (req, res) => {
  try {
    const agendamentos = await Agendamento.find().lean();
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=agendamentos.json');
    res.json(agendamentos);
  } catch (error) {
    console.error('Erro ao exportar JSON:', error);
    res.status(500).json({ erro: 'Erro ao exportar dados', detalhes: error.message });
  }
};

export const exportarUsuariosCSV = async (req, res) => {
  try {
    const usuarios = await Users.find().select('-senha').lean();
    
    const headers = ['ID', 'Nome', 'Email', 'Tipo', 'Ativo', 'Criado Em'];
    const csvRows = [headers.join(',')];

    usuarios.forEach(user => {
      const row = [
        user._id,
        `"${user.nome || ''}"`,
        `"${user.email || ''}"`,
        user.type || '',
        user.ativo ? 'Sim' : 'Não',
        user.criadoEm ? new Date(user.criadoEm).toISOString() : ''
      ];
      csvRows.push(row.join(','));
    });

    const csv = csvRows.join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=usuarios.csv');
    res.send('\ufeff' + csv);
  } catch (error) {
    console.error('Erro ao exportar CSV:', error);
    res.status(500).json({ erro: 'Erro ao exportar dados', detalhes: error.message });
  }
};

