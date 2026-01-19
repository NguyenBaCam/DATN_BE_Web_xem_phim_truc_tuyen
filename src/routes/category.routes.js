const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

// Định tuyến công khai
router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);

// Định tuyến admin
router.use(authMiddleware, adminMiddleware); // Bảo vệ route admin

router.post('/', categoryController.createCategory);
router.put('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);
router.patch('/:id/toggle', categoryController.toggleCategoryStatus);

module.exports = router;
