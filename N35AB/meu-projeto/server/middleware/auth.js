// server/middleware/auth.js
import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  // Pega o token do header Authorization
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Formato: "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ erro: 'Token de acesso não fornecido' });
  }

  try {
    // Verifica e decodifica o token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Adiciona os dados do usuário ao request para uso nos controllers
    req.user = decoded;
    
    next(); // Continua para a próxima função (controller)
  } catch (error) {
    return res.status(403).json({ erro: 'Token inválido ou expirado' });
  }
};

// Middleware opcional para verificar se o usuário é admin
export const requireAdmin = (req, res, next) => {
  if (req.user && req.user.type === 'admin') {
    next();
  } else {
    return res.status(403).json({ erro: 'Acesso negado. Apenas administradores.' });
  }
};

