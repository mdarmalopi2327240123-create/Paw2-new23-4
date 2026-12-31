const express = require('express');
const router = express.Router();
const kamarController = require('../controllers/KamarController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', kamarController.getAll);
router.get('/:id', kamarController.getById);
router.post('/', verifyToken, requireAdmin, kamarController.create);
router.put('/:id', verifyToken, requireAdmin, kamarController.update);
router.delete('/:id', verifyToken, requireAdmin, kamarController.remove);

module.exports = router;
