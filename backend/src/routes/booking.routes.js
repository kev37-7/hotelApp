const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { authenticate, authenticateAdmin } = require('../middlewares/auth.middleware');

// Rutas protegidas (requieren autenticación)
router.post('/', authenticate, bookingController.create);
router.get('/', authenticate, bookingController.getAll);
router.get('/:id', authenticate, bookingController.getById);
router.patch('/:id/cancel', authenticate, bookingController.cancel);

// Rutas solo para admin
router.patch('/:id/status', authenticateAdmin, bookingController.updateStatus);
router.get('/stats/summary', authenticateAdmin, bookingController.getStats);

module.exports = router;