const mysql = require('mysql2/promise');
const config = require('./config');

// Crear el pool de conexiones
const pool = mysql.createPool(config.db);

// Función para verificar la conexión
const checkConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Conexión a MySQL exitosa');
    connection.release();
    return true;
  } catch (error) {
    console.error('Error al conectar con MySQL:', error.message);
    return false;
  }
};

// Función helper para ejecutar queries
const query = async (sql, params) => {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  pool,
  checkConnection,
  query
};