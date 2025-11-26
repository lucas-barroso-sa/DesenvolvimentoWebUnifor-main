// server/middleware/permissions.js

/**
 * Sistema de permissões granular
 * Permissões: 
 * - agendamentos:read, agendamentos:write, agendamentos:delete
 * - usuarios:read, usuarios:write, usuarios:delete
 * - dashboard:read
 * - export:read
 */

// Define permissões por tipo de usuário
const rolePermissions = {
  admin: [
    'agendamentos:read',
    'agendamentos:write',
    'agendamentos:delete',
    'usuarios:read',
    'usuarios:write',
    'usuarios:delete',
    'dashboard:read',
    'export:read'
  ],
  user: [
    'agendamentos:read',
    'agendamentos:write',
    'dashboard:read'
  ]
};

export const checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }

    const userType = req.user.type || 'user';
    const permissions = rolePermissions[userType] || [];

    if (!permissions.includes(permission)) {
      return res.status(403).json({ 
        erro: 'Permissão negada',
        permissaoRequerida: permission,
        permissoesDisponiveis: permissions
      });
    }

    next();
  };
};

// Middleware para múltiplas permissões (OR)
export const checkAnyPermission = (...permissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ erro: 'Usuário não autenticado' });
    }

    const userType = req.user.type || 'user';
    const userPermissions = rolePermissions[userType] || [];

    const hasPermission = permissions.some(perm => userPermissions.includes(perm));

    if (!hasPermission) {
      return res.status(403).json({ 
        erro: 'Permissão negada',
        permissoesRequeridas: permissions,
        permissoesDisponiveis: userPermissions
      });
    }

    next();
  };
};

// Helper para verificar permissão no código
export const hasPermission = (userType, permission) => {
  const permissions = rolePermissions[userType] || [];
  return permissions.includes(permission);
};

