const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.get('/', auth, ticketController.list);
router.post('/', auth, requireRole('USER', 'MANAGER', 'ITTEAM'), ticketController.create);
router.post('/:id/approve', auth, requireRole('MANAGER'), ticketController.approve);
router.post('/:id/reject', auth, requireRole('MANAGER'), ticketController.reject);
router.post('/:id/deliver', auth, requireRole('ITTEAM'), ticketController.markDelivered);
router.post('/:id/confirm', auth, requireRole('USER', 'MANAGER', 'ITTEAM'), ticketController.confirm);

module.exports = router;
