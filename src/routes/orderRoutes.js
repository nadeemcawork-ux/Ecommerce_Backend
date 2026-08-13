const express = require('express')
const {
  createOrder, getMyOrders, getOrderById, listAllOrders, updateOrderStatus,
} = require('../controllers/orderController')

const { protect, restrictTo } = require('../middleware/auth')

const validate = require('../middleware/validate')

const { createOrderSchema, updateOrderStatusSchema } = require('../validators/orderValidators')

const router = express.Router()

router.use(protect)

router.post('/', validate(createOrderSchema), createOrder)
router.get('/my', getMyOrders)
router.get('/:id', getOrderById)

router.get('/', restrictTo('admin'), listAllOrders)
router.patch('/:id/status', restrictTo('admin'), updateOrderStatus)

module.exports = router;