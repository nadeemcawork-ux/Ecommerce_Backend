const express = require('express');

const {
  createProduct, updateProduct, deleteProduct, listProductsAdmin, listProducts, getProduct,
} = require('../controllers/productController');

const { protect, restrictTo } = require('../middleware/auth')

const validate = require('../middleware/validate')

const { createProductSchema, updateProductSchema } = require('../validators/productValidators')

const router = express.Router();

router.get('/', listProducts);
router.get('/admin', protect, restrictTo('admin'), listProductsAdmin);
router.get('/:id', getProduct);

router.post('/', protect, restrictTo('admin'), validate(createProductSchema), createProduct);
router.patch('/:id', protect, restrictTo('admin'), validate(updateProductSchema), updateProduct);
router.delete('/:id', protect, restrictTo('admin'), deleteProduct);

module.exports = router;