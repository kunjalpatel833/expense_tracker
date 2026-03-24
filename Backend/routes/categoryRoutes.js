const express = require('express');
const { getCategories, addCategory, deleteCategory } = require('../controllers/categoryController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, getCategories);
router.post('/', authMiddleware, addCategory);
router.delete('/:id', authMiddleware, deleteCategory);

module.exports = router;
