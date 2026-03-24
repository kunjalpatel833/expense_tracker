const mongoose = require('mongoose');

const smsTransactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sender: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    extractedType: {
        type: String,
        enum: ['Income', 'Expense', 'Unknown'],
        required: true
    },
    extractedAmount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['PROCESSED', 'FAILED_TO_PARSE'],
        default: 'PROCESSED'
    },
    date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model('SmsTransaction', smsTransactionSchema);
