const User = require('../models/User');
const { signToken } = require('../utils/jwt');

const authController = {
  /**
   * Registro de nuevo usuario
   * POST /api/auth/register
   */
  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;

      // Validaciones básicas
      if (!name || !email || !password) {
        return res.status(400).json({
          error: 'Todos los campos son requeridos: name, email, password'
        });
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          error: 'Formato de email inválido'
        });
      }

      // Validar longitud de contraseña
      if (password.length < 6) {
        return res.status(400).json({
          error: 'La contraseña debe tener al menos 6 caracteres'
        });
      }

      // Verificar si el email ya existe
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          error: 'El email ya está registrado'
        });
      }

      // Crear usuario
      const newUser = await User.create({ name, email, password, role });

      // Generar token
      const token = signToken({
        id: newUser.id,
        email: newUser.email,
        role: newUser.role
      });

      res.status(201).json({
        message: 'Usuario registrado exitosamente',
        token,
        user: newUser
      });

    } catch (error) {
      console.error('Error en register:', error);
      res.status(500).json({
        error: 'Error al registrar usuario',
        details: error.message
      });
    }
  },

  /**
   * Login de usuario
   * POST /api/auth/login
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validaciones básicas
      if (!email || !password) {
        return res.status(400).json({
          error: 'Email y contraseña son requeridos'
        });
      }

      // Buscar usuario
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          error: 'Credenciales inválidas'
        });
      }

      // Verificar contraseña
      const isValidPassword = await User.comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: 'Credenciales inválidas'
        });
      }

      // Generar token
      const token = signToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      // No enviar la contraseña en la respuesta
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        message: 'Login exitoso',
        token,
        user: userWithoutPassword
      });

    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({
        error: 'Error al iniciar sesión',
        details: error.message
      });
    }
  },

  /**
   * Obtener información del usuario autenticado
   * GET /api/auth/me
   */
  async me(req, res) {
    try {
      // req.user viene del middleware de autenticación
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({
          error: 'Usuario no encontrado'
        });
      }

      res.json({
        user
      });

    } catch (error) {
      console.error('Error en me:', error);
      res.status(500).json({
        error: 'Error al obtener información del usuario',
        details: error.message
      });
    }
  }
};

module.exports = authController;