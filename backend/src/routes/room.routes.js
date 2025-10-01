const express = require('express');
const router = express.Router();
const roomController = require('../controllers/room.controller');
const { authenticateAdmin } = require('../middlewares/auth.middleware');

// Rutas públicas (no requieren autenticación)
router.get('/', roomController.getAll);
router.get('/types', roomController.getTypes);
router.get('/:id', roomController.getById);
router.get('/:id/availability', roomController.checkAvailability);

// Rutas protegidas (solo admin)
router.post('/', authenticateAdmin, roomController.create);
router.put('/:id', authenticateAdmin, roomController.update);
router.delete('/:id', authenticateAdmin, roomController.delete);

module.exports = router;