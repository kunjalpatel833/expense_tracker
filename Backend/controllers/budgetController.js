const Budget = require('../models/Budget');

exports.setBudget = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        const { category, month, amount } = req.body;

        if (!category || !month || amount === undefined) {
            return res.status(400).json({ message: 'Category, month, and amount are required' });
        }

        // Upsert budget (update if exists, otherwise create)
        const budget = await Budget.findOneAndUpdate(
            { user: userId, category, month },
            { amount },
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json(budget);
    } catch (err) {
        console.error('Set Budget error:', err);
        res.status(500).json({ message: 'Server error setting budget' });
    }
};

exports.getBudgets = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        const month = req.params.month; // Expected format 'YYYY-MM'

        if (!month) {
            return res.status(400).json({ message: 'Month string is required' });
        }

        const budgets = await Budget.find({ user: userId, month }).sort({ createdAt: -1 });
        res.status(200).json(budgets);
    } catch (err) {
        console.error('Get Budgets error:', err);
        res.status(500).json({ message: 'Server error fetching budgets' });
    }
};

exports.deleteBudget = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        await Budget.findOneAndDelete({ _id: req.params.id, user: userId });
        res.status(200).json({ message: 'Budget deleted successfully' });
    } catch (err) {
        console.error('Delete Budget error:', err);
        res.status(500).json({ message: 'Server error deleting budget' });
    }
};
