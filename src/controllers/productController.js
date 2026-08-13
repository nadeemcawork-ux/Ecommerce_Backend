const asyncHandler = require('../utils/asyncHandler')
const ApiError = require('../utils/ApiError')
const Product = require('../models/Product')
const Category = require('../models/Category')
const { getDescendantIds } = require('../utils/categoryTree')

const createProduct = asyncHandler(async (req, res) => {

  const categoryExists = await Category.findById(req.body.category)

  if (!categoryExists) throw new ApiError(400, 'Category does not exist')

  const product = await Product.create(req.body)
  res.status(201).json({ success: true, data: product })

})

const updateProduct = asyncHandler(async (req, res) => {

  if (req.body.category) {

    const categoryExists = await Category.findById(req.body.category)
    if (!categoryExists) throw new ApiError(400, 'Category does not exist')

  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {

    new: true,
    runValidators: true,

  })

  if (!product) throw new ApiError(404, 'Product not found')

  res.status(200).json({ success: true, data: product })

})

const deleteProduct = asyncHandler(async (req, res) => {

  const product = await Product.findByIdAndDelete(req.params.id)

  if (!product) throw new ApiError(404, 'Product not found')

  res.status(200).json({ success: true, message: 'Product deleted' })

})

const listProductsAdmin = asyncHandler(async (req, res) => {

  const { page = 1, limit = 20 } = req.query

  const skip = (Number(page) - 1) * Number(limit)

  const [products, total] = await Promise.all([

    Product.find().populate('category', 'name slug').skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Product.countDocuments(),

  ])

  res.status(200).json({

    success: true,
    data: products,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },

  })

})

const listProducts = asyncHandler(async (req, res) => {

  const {

    search, category, minPrice, maxPrice,
    sort = '-createdAt', page = 1, limit = 20,
  } = req.query;

  const filter = { status: 'active' }

  if (search) {

    filter.$text = { $search: search }

  }

  if (category) {

    const allCategories = await Category.find().select('_id parent').lean()
    const descendantIds = getDescendantIds(allCategories, category)
    filter.category = { $in: [category, ...descendantIds] }

  }

  if (minPrice || maxPrice) {

    filter.price = {}
    if (minPrice) filter.price.$gte = Number(minPrice)
    if (maxPrice) filter.price.$lte = Number(maxPrice)

  }

  const skip = (Number(page) - 1) * Number(limit)

  const [products, total] = await Promise.all([

    Product.find(filter).populate('category', 'name slug').skip(skip).limit(Number(limit)).sort(sort),
    Product.countDocuments(filter),

  ])

  res.status(200).json({

    success: true,
    data: products,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },

  })

})

const getProduct = asyncHandler(async (req, res) => {

  const product = await Product.findById(req.params.id).populate('category', 'name slug')
  if (!product) throw new ApiError(404, 'Product not found')
  res.status(200).json({ success: true, data: product })

})

module.exports = { createProduct, updateProduct, deleteProduct, listProductsAdmin, listProducts, getProduct };