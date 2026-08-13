const express = require('express')

const {
  createCategory, updateCategory, listCategories, getCategoryTree, deleteCategory,
} = require('../controllers/categoryController')

const { protect, restrictTo } = require('../middleware/auth')

const validate = require('../middleware/validate')

const { createCategorySchema, updateCategorySchema } = require('../validators/categoryValidators');

const router = express.Router();


router.get('/', listCategories);
router.get('/tree', getCategoryTree);

router.use(protect, restrictTo('admin'))

router.post('/', validate(createCategorySchema), createCategory);
router.patch('/:id', validate(updateCategorySchema), updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;