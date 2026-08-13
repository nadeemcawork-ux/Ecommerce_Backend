const asyncHandler = require('../utils/asyncHandler')
const ApiError = require('../utils/ApiError')
const Category = require('../models/Category')
const { wouldCreateCycle, buildTree } = require('../utils/categoryTree')

const slugify = (str) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const createCategory = asyncHandler(async (req, res) => {

  const { name, description, parent } = req.body

  if (parent) {

    const parentExists = await Category.findById(parent)
    if (!parentExists) throw new ApiError(400, 'Parent category does not exist')

  }

  let slug = slugify(name)
  const slugExists = await Category.findOne({ slug })

  if (slugExists) {

    slug = `${slug}-${Date.now()}`

  }

  const category = await Category.create({

    name,
    slug,
    description,
    parent: parent || null

  })

  res.status(201).json({ success: true, data: category })

})

const updateCategory = asyncHandler(async (req, res) => {

  const { id } = req.params
  const { name, description, parent, isActive } = req.body

  const category = await Category.findById(id)
  if (!category) throw new ApiError(404, 'Category not found')

  if (parent !== undefined && String(parent) !== String(category.parent)) {

    if (parent) {

      const parentExists = await Category.findById(parent)
      if (!parentExists) throw new ApiError(400, 'Parent category does not exist')

      const cycle = await wouldCreateCycle(id, parent)
      if (cycle) {

        throw new ApiError(400, 'This would create a circular category relationship')

      }

    }

    category.parent = parent || null

  }

  if (name !== undefined) category.name = name
  if (description !== undefined) category.description = description
  if (isActive !== undefined) category.isActive = isActive

  await category.save()
  res.status(200).json({ success: true, data: category })

})

const listCategories = asyncHandler(async (req, res) => {

  const categories = await Category.find().sort({ name: 1 })
  res.status(200).json({ success: true, data: categories })

})


const getCategoryTree = asyncHandler(async (req, res) => {

  const categories = await Category.find({ isActive: true }).lean()
  const tree = buildTree(categories, null);
  res.status(200).json({ success: true, data: tree })

})

const deleteCategory = asyncHandler(async (req, res) => {

  const { id } = req.params

  const childExists = await Category.findOne({ parent: id })

  if (childExists) {

    throw new ApiError(400, 'Cannot delete a category that has subcategories. Delete or reassign them first.')

  }

  const category = await Category.findByIdAndDelete(id)

  if (!category) throw new ApiError(404, 'Category not found')

  res.status(200).json({ success: true, message: 'Category deleted' })

})

module.exports = { createCategory, updateCategory, listCategories, getCategoryTree, deleteCategory };