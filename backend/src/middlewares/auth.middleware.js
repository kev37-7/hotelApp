const { verifyToken } = require('../utils/jwt');

/**
 * Middleware para verificar autenticación con JWT
 */
const authenticate = (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: 'Token no proporcionado'
      });
    }

    // Verificar formato: "Bearer TOKEN"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        error: 'Formato de token inválido. Use: Bearer [token]'
      });
    }

    const token = parts[1];

    // Verificar y decodificar token
    const decoded = verifyToken(token);

    // Agregar información del usuario a la request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    next();

  } catch (error) {
    return res.status(401).json({
      error: 'Token inválido o expirado',
      details: error.message
    });
  }
};

/**
 * Middleware para verificar rol de administrador
 */
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Acceso denegado. Se requiere rol de administrador'
    });
  }
  next();
};

/**
 * Middleware combinado: autenticar y verificar admin
 */
const authenticateAdmin = [authenticate, isAdmin];

module.exports = {
  authenticate,
  isAdmin,
  authenticateAdmin
};