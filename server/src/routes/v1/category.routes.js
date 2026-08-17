const express = require('express');
const controller = require('../../controllers/category.controller');

const router = express.Router();

router.get('/', controller.listCategories); // public, needed for the report form dropdown

module.exports = router;