const mongoose = require('mongoose');

const recurringRuleSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['Expense', 'Income'],
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    cadence: {
        type: String,
        enum: ['Daily', 'Weekly', 'Monthly', 'Yearly'],
        required: true
    },
    startDate: {
        type: Date,
        required: true
    },
    nextRunDate: {
        type: Date,
        required: true
    },
    notes: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Active', 'Paused'],
        default: 'Active'
    }
}, { timestamps: true });

module.exports = mongoose.model('RecurringRule', recurringRuleSchema);
