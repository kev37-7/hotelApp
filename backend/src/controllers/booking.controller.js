const Booking = require('../models/Booking');
const Room = require('../models/Room');

const bookingController = {
  /**
   * Crear nueva reserva
   * POST /api/bookings
   */
  async create(req, res) {
    try {
      const { room_id, check_in, check_out } = req.body;
      const userId = req.user.id; // Del middleware de autenticación

      // Validaciones básicas
      if (!room_id || !check_in || !check_out) {
        return res.status(400).json({
          error: 'Campos requeridos: room_id, check_in, check_out'
        });
      }

      // Validar formato de fechas
      const checkInDate = new Date(check_in);
      const checkOutDate = new Date(check_out);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
        return res.status(400).json({
          error: 'Formato de fecha inválido. Use YYYY-MM-DD'
        });
      }

      // Validar que check_in sea hoy o futuro
      if (checkInDate < today) {
        return res.status(400).json({
          error: 'La fecha de entrada no puede ser en el pasado'
        });
      }

      // Validar que check_out sea después de check_in
      if (checkOutDate <= checkInDate) {
        return res.status(400).json({
          error: 'La fecha de salida debe ser posterior a la fecha de entrada'
        });
      }

      // Verificar que la habitación existe
      const room = await Room.findById(room_id);
      if (!room) {
        return res.status(404).json({
          error: 'Habitación no encontrada'
        });
      }

      // Verificar que la habitación esté disponible
      if (room.status !== 'disponible') {
        return res.status(400).json({
          error: `La habitación no está disponible (estado: ${room.status})`
        });
      }

      // Calcular número de noches
      const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
      const total = nights * room.price;

      // Crear reserva (con transacción)
      const result = await Booking.create({
        userId,
        roomId: room_id,
        checkIn: check_in,
        checkOut: check_out,
        total
      });

      if (!result.success) {
        return res.status(409).json({
          error: result.error
        });
      }

      // Obtener la reserva completa con datos relacionados
      const booking = await Booking.findById(result.booking.id);

      res.status(201).json({
        message: 'Reserva creada exitosamente',
        booking: {
          ...booking,
          nights
        }
      });

    } catch (error) {
      console.error('Error en create booking:', error);
      res.status(500).json({
        error: 'Error al crear reserva',
        details: error.message
      });
    }
  },

  /**
   * Listar reservas
   * GET /api/bookings
   * - Si es admin: ve todas las reservas
   * - Si es cliente: solo ve sus reservas
   */
  async getAll(req, res) {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      const filters = {};

      // Si no es admin, solo puede ver sus propias reservas
      if (userRole !== 'admin') {
        filters.userId = userId;
      }

      // Filtros opcionales de query params
      if (req.query.status) {
        filters.status = req.query.status;
      }

      if (req.query.room_id) {
        filters.roomId = req.query.room_id;
      }

      const bookings = await Booking.getAll(filters);

      res.json({
        count: bookings.length,
        bookings
      });

    } catch (error) {
      console.error('Error en getAll bookings:', error);
      res.status(500).json({
        error: 'Error al obtener reservas',
        details: error.message
      });
    }
  },

  /**
   * Obtener detalle de una reserva
   * GET /api/bookings/:id
   */
  async getById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const booking = await Booking.findById(id);

      if (!booking) {
        return res.status(404).json({
          error: 'Reserva no encontrada'
        });
      }

      // Verificar que el usuario tenga permiso para ver esta reserva
      if (userRole !== 'admin' && booking.user_id !== userId) {
        return res.status(403).json({
          error: 'No tienes permiso para ver esta reserva'
        });
      }

      // Calcular noches
      const checkIn = new Date(booking.check_in);
      const checkOut = new Date(booking.check_out);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

      res.json({
        booking: {
          ...booking,
          nights
        }
      });

    } catch (error) {
      console.error('Error en getById booking:', error);
      res.status(500).json({
        error: 'Error al obtener reserva',
        details: error.message
      });
    }
  },

  /**
   * Cancelar reserva
   * PATCH /api/bookings/:id/cancel
   */
  async cancel(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      const booking = await Booking.findById(id);

      if (!booking) {
        return res.status(404).json({
          error: 'Reserva no encontrada'
        });
      }

      // Verificar permisos
      if (userRole !== 'admin' && booking.user_id !== userId) {
        return res.status(403).json({
          error: 'No tienes permiso para cancelar esta reserva'
        });
      }

      // Verificar que no esté ya cancelada
      if (booking.status === 'cancelada') {
        return res.status(400).json({
          error: 'La reserva ya está cancelada'
        });
      }

      // Cancelar
      const cancelled = await Booking.cancel(id);

      if (!cancelled) {
        return res.status(500).json({
          error: 'No se pudo cancelar la reserva'
        });
      }

      res.json({
        message: 'Reserva cancelada exitosamente'
      });

    } catch (error) {
      console.error('Error en cancel booking:', error);
      res.status(500).json({
        error: 'Error al cancelar reserva',
        details: error.message
      });
    }
  },

  /**
   * Actualizar estado de reserva (solo admin)
   * PATCH /api/bookings/:id/status
   */
  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Validar estado
      const validStatuses = ['pendiente', 'confirmada', 'cancelada'];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({
          error: `Estado inválido. Valores permitidos: ${validStatuses.join(', ')}`
        });
      }

      const booking = await Booking.findById(id);

      if (!booking) {
        return res.status(404).json({
          error: 'Reserva no encontrada'
        });
      }

      const updated = await Booking.updateStatus(id, status);

      if (!updated) {
        return res.status(500).json({
          error: 'No se pudo actualizar el estado'
        });
      }

      res.json({
        message: 'Estado actualizado exitosamente',
        status
      });

    } catch (error) {
      console.error('Error en updateStatus booking:', error);
      res.status(500).json({
        error: 'Error al actualizar estado',
        details: error.message
      });
    }
  },

  /**
   * Obtener estadísticas de reservas (solo admin)
   * GET /api/bookings/stats
   */
  async getStats(req, res) {
    try {
      const stats = await Booking.getStats();

      res.json({
        stats
      });

    } catch (error) {
      console.error('Error en getStats:', error);
      res.status(500).json({
        error: 'Error al obtener estadísticas',
        details: error.message
      });
    }
  }
};

module.exports = bookingController;