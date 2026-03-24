const RecurringRule = require('../models/RecurringRule');
const Expense = require('../models/Expense');
const Income = require('../models/Income');

// Helper to calculate the next run date based on cadence
function getNextRunDate(currentDate, cadence) {
    const nextDate = new Date(currentDate);
    if (cadence === 'Daily') {
        nextDate.setDate(nextDate.getDate() + 1);
    } else if (cadence === 'Weekly') {
        nextDate.setDate(nextDate.getDate() + 7);
    } else if (cadence === 'Monthly') {
        nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (cadence === 'Yearly') {
        nextDate.setFullYear(nextDate.getFullYear() + 1);
    }
    return nextDate;
}

exports.createRule = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        const { title, type, amount, category, cadence, startDate, notes } = req.body;
        
        // Ensure starting dates have hours cleared to avoid timezone creep issues
        const sDate = new Date(startDate);
        sDate.setHours(0, 0, 0, 0);

        const newRule = new RecurringRule({
            user: userId,
            title,
            type,
            amount,
            category,
            cadence,
            startDate: sDate,
            nextRunDate: sDate, // Initially, next run is the start date
            notes
        });

        await newRule.save();
        res.status(201).json(newRule);
    } catch (err) {
        console.error('Create Recurring Rule error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getRules = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        const rules = await RecurringRule.find({ user: userId }).sort({ createdAt: -1 });
        res.json(rules);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateRule = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        const ruleId = req.params.id;
        
        const updatedRule = await RecurringRule.findOneAndUpdate(
            { _id: ruleId, user: userId },
            req.body,
            { new: true }
        );
        res.json(updatedRule);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteRule = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        await RecurringRule.findOneAndDelete({ _id: req.params.id, user: userId });
        res.json({ message: 'Rule deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.generateTransactions = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        // Find all active rules where nextRunDate is today or earlier
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Up to end of today

        const activeRules = await RecurringRule.find({
            user: userId,
            status: 'Active',
            nextRunDate: { $lte: today }
        });

        let generatedCount = 0;

        for (let rule of activeRules) {
            // Depending on how far in the past it is, generate missed occurrences
            let iterDate = new Date(rule.nextRunDate);
            
            while (iterDate <= today) {
                // Create actual transaction
                if (rule.type === 'Expense') {
                    const exp = new Expense({
                        user: rule.user,
                        title: rule.title + (rule.notes ? ` - ${rule.notes}` : '') + ' (Recur)',
                        amount: rule.amount,
                        category: rule.category,
                        date: new Date(iterDate) // Ensure deep copy of date
                    });
                    await exp.save();
                } else if (rule.type === 'Income') {
                    const inc = new Income({
                        user: rule.user,
                        source: rule.title + (rule.notes ? ` - ${rule.notes}` : '') + ' (Recur)',
                        amount: rule.amount,
                        date: new Date(iterDate)
                    });
                    await inc.save();
                }
                
                generatedCount++;
                // Advance the loop
                iterDate = getNextRunDate(iterDate, rule.cadence);
            }
            
            // Fast forward the rule's next run date
            rule.nextRunDate = iterDate;
            await rule.save();
        }

        res.json({ message: `Successfully generated ${generatedCount} due transactions.` });
    } catch (err) {
        console.error('Generate transactions error:', err);
        res.status(500).json({ message: 'Server error attempting to generate transactions' });
    }
};
