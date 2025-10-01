const { pool } = require('../config/db');

const Room = {
  /**
   * Obtener todas las habitaciones con filtros opcionales
   */
  async getAll(filters = {}) {
    let sql = 'SELECT * FROM rooms WHERE 1=1';
    const params = [];

    // Filtro por tipo
    if (filters.type) {
      sql += ' AND type = ?';
      params.push(filters.type);
    }

    // Filtro por estado
    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }

    // Filtro por capacidad mínima
    if (filters.capacity) {
      sql += ' AND capacity >= ?';
      params.push(filters.capacity);
    }

    // Filtro por precio máximo
    if (filters.maxPrice) {
      sql += ' AND price <= ?';
      params.push(filters.maxPrice);
    }

    // Ordenar
    sql += ' ORDER BY id DESC';

    const [rows] = await pool.execute(sql, params);
    return rows;
  },

  /**
   * Obtener habitación por ID
   */
  async findById(id) {
    const sql = 'SELECT * FROM rooms WHERE id = ?';
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  /**
   * Obtener habitación por número
   */
  async findByNumber(number) {
    const sql = 'SELECT * FROM rooms WHERE number = ?';
    const [rows] = await pool.execute(sql, [number]);
    return rows[0] || null;
  },

  /**
   * Crear nueva habitación
   */
  async create(roomData) {
    const { number, type, description, price, capacity, status } = roomData;
    
    const sql = `
      INSERT INTO rooms (number, type, description, price, capacity, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await pool.execute(sql, [
      number,
      type,
      description || null,
      price,
      capacity || 1,
      status || 'disponible'
    ]);
    
    return {
      id: result.insertId,
      number,
      type,
      description,
      price,
      capacity: capacity || 1,
      status: status || 'disponible'
    };
  },

  /**
   * Actualizar habitación
   */
  async update(id, roomData) {
    const { number, type, description, price, capacity, status } = roomData;
    
    const sql = `
      UPDATE rooms 
      SET number = ?, type = ?, description = ?, price = ?, capacity = ?, status = ?
      WHERE id = ?
    `;
    
    const [result] = await pool.execute(sql, [
      number,
      type,
      description,
      price,
      capacity,
      status,
      id
    ]);
    
    return result.affectedRows > 0;
  },

  /**
   * Eliminar habitación
   */
  async delete(id) {
    const sql = 'DELETE FROM rooms WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  },

  /**
   * Verificar disponibilidad de habitación en fechas específicas
   */
  async checkAvailability(roomId, checkIn, checkOut) {
    const sql = `
      SELECT COUNT(*) as count 
      FROM bookings 
      WHERE room_id = ? 
        AND status != 'cancelada'
        AND NOT (check_out <= ? OR check_in >= ?)
    `;
    
    const [rows] = await pool.execute(sql, [roomId, checkIn, checkOut]);
    return rows[0].count === 0;
  },

  /**
   * Obtener tipos de habitación disponibles
   */
  async getTypes() {
    const sql = 'SELECT DISTINCT type FROM rooms ORDER BY type';
    const [rows] = await pool.execute(sql);
    return rows.map(row => row.type);
  }
};

module.exports = Room;