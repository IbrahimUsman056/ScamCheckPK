const Category = require('../models/Category');

async function getActiveCategories() {
  return Category.find({ active: true }).select('name description').sort({ name: 1 });
}

module.exports = { getActiveCategories };