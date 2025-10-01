const { pool } = require('../config/db');

const Booking = {
  /**
   * Crear reserva con transacción (evita dobles reservas)
   */
  async create(bookingData) {
    const { userId, roomId, checkIn, checkOut, total } = bookingData;
    
    const connection = await pool.getConnection();
    
    try {
      // Iniciar transacción
      await connection.beginTransaction();
      
      // Verificar disponibilidad con lock (evita race conditions)
      const [conflicts] = await connection.execute(
        `SELECT id FROM bookings 
         WHERE room_id = ? 
           AND status != 'cancelada'
           AND NOT (check_out <= ? OR check_in >= ?)
         FOR UPDATE`,
        [roomId, checkIn, checkOut]
      );
      
      if (conflicts.length > 0) {
        await connection.rollback();
        return { success: false, error: 'Habitación no disponible en las fechas seleccionadas' };
      }
      
      // Insertar reserva
      const [result] = await connection.execute(
        `INSERT INTO bookings (user_id, room_id, check_in, check_out, total, status)
         VALUES (?, ?, ?, ?, ?, 'pendiente')`,
        [userId, roomId, checkIn, checkOut, total]
      );
      
      // Confirmar transacción
      await connection.commit();
      
      return {
        success: true,
        booking: {
          id: result.insertId,
          user_id: userId,
          room_id: roomId,
          check_in: checkIn,
          check_out: checkOut,
          total,
          status: 'pendiente'
        }
      };
      
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  /**
   * Obtener todas las reservas (con filtros)
   */
  async getAll(filters = {}) {
    let sql = `
      SELECT 
        b.*,
        u.name as user_name,
        u.email as user_email,
        r.number as room_number,
        r.type as room_type
      FROM bookings b
      INNER JOIN users u ON b.user_id = u.id
      INNER JOIN rooms r ON b.room_id = r.id
      WHERE 1=1
    `;
    const params = [];

    // Filtro por usuario
    if (filters.userId) {
      sql += ' AND b.user_id = ?';
      params.push(filters.userId);
    }

    // Filtro por habitación
    if (filters.roomId) {
      sql += ' AND b.room_id = ?';
      params.push(filters.roomId);
    }

    // Filtro por estado
    if (filters.status) {
      sql += ' AND b.status = ?';
      params.push(filters.status);
    }

    sql += ' ORDER BY b.created_at DESC';

    const [rows] = await pool.execute(sql, params);
    return rows;
  },

  /**
   * Obtener reserva por ID
   */
  async findById(id) {
    const sql = `
      SELECT 
        b.*,
        u.name as user_name,
        u.email as user_email,
        r.number as room_number,
        r.type as room_type,
        r.description as room_description,
        r.price as room_price
      FROM bookings b
      INNER JOIN users u ON b.user_id = u.id
      INNER JOIN rooms r ON b.room_id = r.id
      WHERE b.id = ?
    `;
    
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  /**
   * Obtener reservas de un usuario
   */
  async findByUserId(userId) {
    return await this.getAll({ userId });
  },

  /**
   * Cancelar reserva
   */
  async cancel(id) {
    const sql = `UPDATE bookings SET status = 'cancelada' WHERE id = ?`;
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  },

  /**
   * Actualizar estado de reserva
   */
  async updateStatus(id, status) {
    const sql = `UPDATE bookings SET status = ? WHERE id = ?`;
    const [result] = await pool.execute(sql, [status, id]);
    return result.affectedRows > 0;
  },

  /**
   * Verificar si una habitación está disponible en fechas específicas
   */
  async checkAvailability(roomId, checkIn, checkOut, excludeBookingId = null) {
    let sql = `
      SELECT COUNT(*) as count 
      FROM bookings 
      WHERE room_id = ? 
        AND status != 'cancelada'
        AND NOT (check_out <= ? OR check_in >= ?)
    `;
    const params = [roomId, checkIn, checkOut];

    // Excluir una reserva específica (útil para ediciones)
    if (excludeBookingId) {
      sql += ' AND id != ?';
      params.push(excludeBookingId);
    }

    const [rows] = await pool.execute(sql, params);
    return rows[0].count === 0;
  },

  /**
   * Obtener estadísticas de reservas
   */
  async getStats() {
    const sql = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
        SUM(CASE WHEN status = 'confirmada' THEN 1 ELSE 0 END) as confirmadas,
        SUM(CASE WHEN status = 'cancelada' THEN 1 ELSE 0 END) as canceladas,
        SUM(total) as ingresos_totales
      FROM bookings
    `;
    
    const [rows] = await pool.execute(sql);
    return rows[0];
  }
};

module.exports = Booking;