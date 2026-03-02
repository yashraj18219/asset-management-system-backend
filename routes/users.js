const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.get('/', auth, requireRole('MANAGER', 'ITTEAM', 'SUPERADMIN'), userController.list);
router.patch('/:id/role', auth, requireRole('SUPERADMIN'), userController.updateRole);

module.exports = router;
