const Room = require('../models/Room');

const roomController = {
  /**
   * Listar todas las habitaciones
   * GET /api/rooms
   * Query params opcionales: ?type=suite&status=disponible&capacity=2&maxPrice=200
   */
  async getAll(req, res) {
    try {
      const filters = {
        type: req.query.type,
        status: req.query.status,
        capacity: req.query.capacity ? parseInt(req.query.capacity) : null,
        maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice) : null
      };

      const rooms = await Room.getAll(filters);

      res.json({
        count: rooms.length,
        rooms
      });

    } catch (error) {
      console.error('Error en getAll rooms:', error);
      res.status(500).json({
        error: 'Error al obtener habitaciones',
        details: error.message
      });
    }
  },

  /**
   * Obtener detalle de una habitación
   * GET /api/rooms/:id
   */
  async getById(req, res) {
    try {
      const { id } = req.params;

      const room = await Room.findById(id);

      if (!room) {
        return res.status(404).json({
          error: 'Habitación no encontrada'
        });
      }

      res.json({ room });

    } catch (error) {
      console.error('Error en getById room:', error);
      res.status(500).json({
        error: 'Error al obtener habitación',
        details: error.message
      });
    }
  },

  /**
   * Crear nueva habitación (solo admin)
   * POST /api/rooms
   */
  async create(req, res) {
    try {
      const { number, type, description, price, capacity, status } = req.body;

      // Validaciones básicas
      if (!number || !type || !price) {
        return res.status(400).json({
          error: 'Campos requeridos: number, type, price'
        });
      }

      // Validar que el precio sea positivo
      if (price <= 0) {
        return res.status(400).json({
          error: 'El precio debe ser mayor a 0'
        });
      }

      // Validar capacidad
      if (capacity && capacity < 1) {
        return res.status(400).json({
          error: 'La capacidad debe ser al menos 1'
        });
      }

      // Verificar que el número de habitación no exista
      const existingRoom = await Room.findByNumber(number);
      if (existingRoom) {
        return res.status(409).json({
          error: 'El número de habitación ya existe'
        });
      }

      // Crear habitación
      const newRoom = await Room.create({
        number,
        type,
        description,
        price,
        capacity,
        status
      });

      res.status(201).json({
        message: 'Habitación creada exitosamente',
        room: newRoom
      });

    } catch (error) {
      console.error('Error en create room:', error);
      res.status(500).json({
        error: 'Error al crear habitación',
        details: error.message
      });
    }
  },

  /**
   * Actualizar habitación (solo admin)
   * PUT /api/rooms/:id
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const { number, type, description, price, capacity, status } = req.body;

      // Verificar que la habitación existe
      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          error: 'Habitación no encontrada'
        });
      }

      // Validaciones
      if (!number || !type || !price) {
        return res.status(400).json({
          error: 'Campos requeridos: number, type, price'
        });
      }

      if (price <= 0) {
        return res.status(400).json({
          error: 'El precio debe ser mayor a 0'
        });
      }

      if (capacity && capacity < 1) {
        return res.status(400).json({
          error: 'La capacidad debe ser al menos 1'
        });
      }

      // Verificar que el número no esté en uso por otra habitación
      if (number !== room.number) {
        const existingRoom = await Room.findByNumber(number);
        if (existingRoom) {
          return res.status(409).json({
            error: 'El número de habitación ya existe'
          });
        }
      }

      // Actualizar
      const updated = await Room.update(id, {
        number,
        type,
        description,
        price,
        capacity,
        status
      });

      if (!updated) {
        return res.status(500).json({
          error: 'No se pudo actualizar la habitación'
        });
      }

      // Obtener habitación actualizada
      const updatedRoom = await Room.findById(id);

      res.json({
        message: 'Habitación actualizada exitosamente',
        room: updatedRoom
      });

    } catch (error) {
      console.error('Error en update room:', error);
      res.status(500).json({
        error: 'Error al actualizar habitación',
        details: error.message
      });
    }
  },

  /**
   * Eliminar habitación (solo admin)
   * DELETE /api/rooms/:id
   */
  async delete(req, res) {
    try {
      const { id } = req.params;

      // Verificar que la habitación existe
      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          error: 'Habitación no encontrada'
        });
      }

      // Eliminar
      const deleted = await Room.delete(id);

      if (!deleted) {
        return res.status(500).json({
          error: 'No se pudo eliminar la habitación'
        });
      }

      res.json({
        message: 'Habitación eliminada exitosamente'
      });

    } catch (error) {
      console.error('Error en delete room:', error);
      
      // Si hay reservas asociadas, no se puede eliminar (FK constraint)
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          error: 'No se puede eliminar la habitación porque tiene reservas asociadas'
        });
      }

      res.status(500).json({
        error: 'Error al eliminar habitación',
        details: error.message
      });
    }
  },

  /**
   * Verificar disponibilidad de habitación
   * GET /api/rooms/:id/availability?checkIn=2025-10-15&checkOut=2025-10-18
   */
  async checkAvailability(req, res) {
    try {
      const { id } = req.params;
      const { checkIn, checkOut } = req.query;

      if (!checkIn || !checkOut) {
        return res.status(400).json({
          error: 'Se requieren las fechas checkIn y checkOut'
        });
      }

      // Verificar que la habitación existe
      const room = await Room.findById(id);
      if (!room) {
        return res.status(404).json({
          error: 'Habitación no encontrada'
        });
      }

      const isAvailable = await Room.checkAvailability(id, checkIn, checkOut);

      res.json({
        roomId: id,
        checkIn,
        checkOut,
        available: isAvailable
      });

    } catch (error) {
      console.error('Error en checkAvailability:', error);
      res.status(500).json({
        error: 'Error al verificar disponibilidad',
        details: error.message
      });
    }
  },

  /**
   * Obtener tipos de habitaciones
   * GET /api/rooms/types
   */
  async getTypes(req, res) {
    try {
      const types = await Room.getTypes();

      res.json({
        types
      });

    } catch (error) {
      console.error('Error en getTypes:', error);
      res.status(500).json({
        error: 'Error al obtener tipos de habitaciones',
        details: error.message
      });
    }
  }
};

module.exports = roomController;