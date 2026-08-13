const mongoose = require('mongoose')
const asyncHandler = require('../utils/asyncHandler')
const ApiError = require('../utils/ApiError')
const Order = require('../models/Order')
const Product = require('../models/Product')

const createOrder = asyncHandler(async (req, res) => {

  const { items, shippingAddress } = req.body

  const session = await mongoose.startSession()
  session.startTransaction()

  try {

    const orderItems = [];
    let totalAmount = 0;

    for (const { product: productId, quantity } of items) {

      const product = await Product.findById(productId).session(session);

      if (!product || product.status !== 'active') {

        throw new ApiError(400, `Product not available: ${productId}`);

      }

      if (product.stock < quantity) {

        throw new ApiError(400, `Insufficient stock for ${product.name}. Available: ${product.stock}`);

      }

      const unitPrice = product.salePrice ?? product.price

      totalAmount += unitPrice * quantity;

      orderItems.push({

        product: product._id,
        name: product.name,
        price: unitPrice,
        quantity,

      })


      const updateResult = await Product.updateOne(

        { _id: product._id, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { session }

      )

      if (updateResult.modifiedCount === 0) {

        throw new ApiError(409, `Stock changed for ${product.name}, please retry`);

      }

    }

    const [order] = await Order.create(

      [{ user: req.user._id, items: orderItems, totalAmount, shippingAddress }],
      { session }

    )

    await session.commitTransaction()
    session.endSession()

    res.status(201).json({ success: true, data: order })

  } catch (err) {

    await session.abortTransaction()
    session.endSession()
    throw err

  }

})

const getMyOrders = asyncHandler(async (req, res) => {

  const { page = 1, limit = 20 } = req.query
  const skip = (Number(page) - 1) * Number(limit)

  const [orders, total] = await Promise.all([

    Order.find({ user: req.user._id }).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Order.countDocuments({ user: req.user._id }),

  ])

  res.status(200).json({

    success: true,
    data: orders,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },

  })

})

const getOrderById = asyncHandler(async (req, res) => {

  const order = await Order.findById(req.params.id).populate('user', 'name email')
  if (!order) throw new ApiError(404, 'Order not found')


  const isOwner = String(order.user._id) === String(req.user._id)
  if (req.user.role !== 'admin' && !isOwner) {

    throw new ApiError(403, 'You do not have access to this order')

  }

  res.status(200).json({ success: true, data: order })

})

const listAllOrders = asyncHandler(async (req, res) => {

  const { status, page = 1, limit = 20 } = req.query
  const filter = {};
  if (status) filter.status = status

  const skip = (Number(page) - 1) * Number(limit)
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Order.countDocuments(filter)

  ])

  res.status(200).json({

    success: true,
    data: orders,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) }

  })

})

const updateOrderStatus = asyncHandler(async (req, res) => {

  const { status } = req.body;

  const order = await Order.findById(req.params.id)

  if (!order) throw new ApiError(404, 'Order not found')

  if (['Delivered', 'Cancelled'].includes(order.status)) {

    throw new ApiError(400, `Cannot change status of an order that is already ${order.status}`)

  }

  order.status = status

  await order.save()

  res.status(200).json({ success: true, data: order })

})

module.exports = { createOrder, getMyOrders, getOrderById, listAllOrders, updateOrderStatus }