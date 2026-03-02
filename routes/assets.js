const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');

router.get('/', auth, assetController.list);
router.post('/', auth, requireRole('MANAGER', 'ITTEAM', 'SUPERADMIN'), assetController.create);
router.get('/:id', auth, assetController.get);
router.patch('/:id', auth, requireRole('MANAGER', 'ITTEAM', 'SUPERADMIN'), assetController.update);
router.delete('/:id', auth, requireRole('MANAGER', 'ITTEAM', 'SUPERADMIN'), assetController.remove);

module.exports = router;
