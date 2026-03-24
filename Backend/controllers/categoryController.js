const Category = require('../models/Category');

exports.getCategories = async (req, res) => {
    try {
        const categories = await Category.find({ user: req.user.userId || req.user });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.addCategory = async (req, res) => {
    try {
        const { name, type, color } = req.body;
        const userId = req.user.userId || req.user;

        // Check if category already exists for user
        const existingCategory = await Category.findOne({ name, type, user: userId });
        if (existingCategory) {
            return res.status(400).json({ message: 'Category already exists' });
        }

        const newCategory = new Category({
            user: userId,
            name,
            type,
            color
        });

        await newCategory.save();
        res.status(201).json(newCategory);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const userId = req.user.userId || req.user;
        const category = await Category.findOneAndDelete({ _id: req.params.id, user: userId });
        
        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }
        res.status(200).json({ message: 'Category removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};
