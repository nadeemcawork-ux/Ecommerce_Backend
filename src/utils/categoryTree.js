const mongoose = require('mongoose')
const Category = require('../models/Category')
const ApiError = require('./ApiError')

const wouldCreateCycle = async (categoryId, newParentId) => {

  if (!newParentId) return false

  if (String(categoryId) === String(newParentId)) {

    return true

  }

  let currentId = newParentId;

  const visited = new Set();

  while (currentId) {

    if (String(currentId) === String(categoryId)) {

      return true

    }

    if (visited.has(String(currentId))) {

      break

    }

    visited.add(String(currentId))

    const current = await Category.findById(currentId).select('parent')

    if (!current) break

    currentId = current.parent

  }

  return false;
}

const buildTree = (categories, parentId = null) => {

  return categories.filter((cat) => String(cat.parent) === String(parentId))
    .map((cat) => ({

      _id: cat._id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      isActive: cat.isActive,
      children: buildTree(categories, cat._id),

    }))
}

const getDescendantIds = (categories, rootId) => {

  const directChildren = categories.filter(

    (cat) => String(cat.parent) === String(rootId)

  )

  let ids = directChildren.map((c) => c._id)

  for (const child of directChildren) {

    ids = ids.concat(getDescendantIds(categories, child._id))

  }

  return ids;
  
}

module.exports = { wouldCreateCycle, buildTree, getDescendantIds };