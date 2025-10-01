const express = require('express');
const cors = require('cors');
const config = require('./src/config/config');
const { checkConnection } = require('./src/config/db');

const app = express();

// Middlewares globales
app.use(cors(config.cors));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Hotel - Sistema de Reservas',
    version: '1.0.0',
    status: 'running'
  });
});

// Rutas
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/rooms', require('./src/routes/room.routes'));
app.use('/api/bookings', require('./src/routes/booking.routes'));

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Ruta no encontrada',
    path: req.path 
  });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(config.env === 'development' && { stack: err.stack })
  });
});

// Iniciar servidor
const startServer = async () => {
  try {
    // Verificar conexión a la BD
    const dbConnected = await checkConnection();
    
    if (!dbConnected) {
      console.error('No se pudo conectar a la base de datos');
      console.log('Verifica tu archivo .env y que MySQL esté corriendo');
      process.exit(1);
    }
    
    // Iniciar servidor
    app.listen(config.port, () => {
      console.log('========================================');
      console.log(`Servidor corriendo en puerto ${config.port}`);
      console.log(`Entorno: ${config.env}`);
      console.log(`URL: http://localhost:${config.port}`);
      console.log('========================================');
    });
    
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();