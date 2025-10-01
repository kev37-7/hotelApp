const { pool } = require('../config/db');
const bcrypt = require('bcryptjs');

const User = {
  /**
   * Crear un nuevo usuario
   */
  async create(userData) {
    const { name, email, password, role = 'cliente' } = userData;
    
    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `;
    
    const [result] = await pool.execute(sql, [name, email, hashedPassword, role]);
    
    return {
      id: result.insertId,
      name,
      email,
      role
    };
  },

  /**
   * Buscar usuario por email
   */
  async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await pool.execute(sql, [email]);
    return rows[0] || null;
  },

  /**
   * Buscar usuario por ID
   */
  async findById(id) {
    const sql = 'SELECT id, name, email, role, created_at FROM users WHERE id = ?';
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  /**
   * Verificar contraseña
   */
  async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },

  /**
   * Obtener todos los usuarios (admin)
   */
  async getAll() {
    const sql = 'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC';
    const [rows] = await pool.execute(sql);
    return rows;
  },

  /**
   * Actualizar usuario
   */
  async update(id, userData) {
    const { name, email } = userData;
    const sql = 'UPDATE users SET name = ?, email = ? WHERE id = ?';
    const [result] = await pool.execute(sql, [name, email, id]);
    return result.affectedRows > 0;
  },

  /**
   * Eliminar usuario
   */
  async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  }
};

module.exports = User;