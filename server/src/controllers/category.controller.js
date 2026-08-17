const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const categoryService = require('../services/category.service');

const listCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getActiveCategories();
  return success(res, { message: 'Categories retrieved', data: { categories } });
});

module.exports = { listCategories };