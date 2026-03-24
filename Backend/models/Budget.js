const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: true
    },
    month: {
        type: String, // Format: YYYY-MM (e.g. 2025-09)
        required: true
    },
    amount: {
        type: Number,
        required: true
    }
}, { timestamps: true });

// Ensure only one budget per category per month per user
budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
