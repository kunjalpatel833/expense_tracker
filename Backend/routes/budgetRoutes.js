const express = require('express');
const { setBudget, getBudgets, deleteBudget } = require('../controllers/budgetController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', auth, setBudget);
router.get('/:month', auth, getBudgets);
router.delete('/:id', auth, deleteBudget);

module.exports = router;
