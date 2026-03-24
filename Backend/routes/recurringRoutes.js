const express = require('express');
const { createRule, getRules, updateRule, deleteRule, generateTransactions } = require('../controllers/recurringController');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', auth, createRule);
router.get('/', auth, getRules);
router.put('/:id', auth, updateRule);
router.delete('/:id', auth, deleteRule);
router.post('/generate', auth, generateTransactions);

module.exports = router;
