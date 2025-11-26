import express from 'express'

import {criarUsers, listarUsers, loginUser} 
from "../controllers/UsersController.js"

import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { checkPermission } from '../middleware/permissions.js';

const router = express.Router();


// Rotas públicas (não precisam de autenticação)
router.post("/registrar", criarUsers)
router.post("/login", loginUser)

// Rota protegida - requer permissão usuarios:read
router.get("/listarUser", authenticateToken, checkPermission('usuarios:read'), listarUsers)


export default router