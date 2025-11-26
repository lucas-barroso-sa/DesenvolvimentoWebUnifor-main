// server/routes/agendamentoRoutes.js

import express from 'express';
import {
  listarAgendamentos,
  obterAgendamento,
  criarAgendamento,
  atualizarAgendamento,
  deletarAgendamento,
  listarparametros
} from '../controllers/agendamentoController.js';

import {listarUsers} from '../controllers/UsersController.js';
import { authenticateToken } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { checkPermission } from '../middleware/permissions.js';
 
const router = express.Router();


// router.get('/users', listarUsers);

// Rotas protegidas com autenticação JWT, cache e permissões granulares
router.get('/listarAg', authenticateToken, checkPermission('agendamentos:read'), cacheMiddleware(180), listarAgendamentos);
router.get('/listaId/:id', authenticateToken, checkPermission('agendamentos:read'), obterAgendamento);
router.post('/criarAg', authenticateToken, checkPermission('agendamentos:write'), criarAgendamento);
router.put('/:id', authenticateToken, checkPermission('agendamentos:write'), atualizarAgendamento);
router.delete('/excluirAg/:id', authenticateToken, checkPermission('agendamentos:delete'), deletarAgendamento);

router.get('/listarparametros', listarparametros);
// Rota inválida dentro de /agendamento/*
router.use((req, res) => {
  res.status(404).json({
    erro: 'Subrota de /agendamento não encontrada',
    caminho: req.originalUrl
  });
});


export default router;
