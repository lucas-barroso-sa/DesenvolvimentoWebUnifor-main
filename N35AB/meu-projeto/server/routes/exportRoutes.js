// server/routes/exportRoutes.js
import express from 'express';
import {
  exportarAgendamentosCSV,
  exportarAgendamentosJSON,
  exportarUsuariosCSV
} from '../controllers/exportController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Rotas de exportação - requerem autenticação
router.get('/agendamentos/csv', authenticateToken, exportarAgendamentosCSV);
router.get('/agendamentos/json', authenticateToken, exportarAgendamentosJSON);
router.get('/usuarios/csv', authenticateToken, requireAdmin, exportarUsuariosCSV);

export default router;

