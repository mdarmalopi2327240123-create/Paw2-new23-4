const express = require('express');
const router = express.Router();
const gedungController = require('../controllers/GedungController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', gedungController.getAll);
router.get('/:id', gedungController.getById);
router.post('/', verifyToken, requireAdmin, gedungController.create);
router.put('/:id', verifyToken, requireAdmin, gedungController.update);
router.delete('/:id', verifyToken, requireAdmin, gedungController.remove);

module.exports = router;
