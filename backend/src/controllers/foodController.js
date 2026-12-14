const { Op } = require('sequelize');
const cloudinary = require('../config/cloudinary');
const { FoodCategory, FoodItem } = require('../models');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ok, created } = require('../utils/response');

const include = [{ model: FoodCategory, as: 'category', attributes: ['id', 'name'] }];
const FIELDS = ['categoryId', 'name', 'description', 'price', 'imageUrl', 'imagePublicId', 'isAvailable'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const destroyImage = (publicId) => publicId && cloudinary.uploader.destroy(publicId).catch(() => {});

exports.list = asyncHandler(async (req, res) => {
  const { categoryId, search, available } = req.query;
  const where = {};
  if (categoryId) where.categoryId = categoryId;
  if (available === 'true') where.isAvailable = true;
  if (search) where[Op.or] = [{ name: { [Op.iLike]: `%${search}%` } }, { description: { [Op.iLike]: `%${search}%` } }];
  ok(res, await FoodItem.findAll({ where, include, order: [[{ model: FoodCategory, as: 'category' }, 'sortOrder', 'ASC'], ['name', 'ASC']] }));
});

exports.getById = asyncHandler(async (req, res) => {
  const item = await FoodItem.findByPk(req.params.id, { include });
  if (!item) throw ApiError.notFound('Menu item not found');
  ok(res, item);
});

exports.create = asyncHandler(async (req, res) => {
  const item = await FoodItem.create(pick(req.body));
  created(res, await FoodItem.findByPk(item.id, { include }), 'Menu item created');
});

exports.update = asyncHandler(async (req, res) => {
  const item = await FoodItem.findByPk(req.params.id);
  if (!item) throw ApiError.notFound('Menu item not found');
  const oldId = item.imagePublicId;
  await item.update(pick(req.body));
  if (req.body.imagePublicId !== undefined && oldId && oldId !== item.imagePublicId) destroyImage(oldId);
  ok(res, await FoodItem.findByPk(item.id, { include }), 'Menu item updated');
});

exports.remove = asyncHandler(async (req, res) => {
  const item = await FoodItem.findByPk(req.params.id);
  if (!item) throw ApiError.notFound('Menu item not found');
  try {
    await item.destroy();
  } catch (err) {
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      throw ApiError.conflict('This item appears in past orders. Mark it unavailable instead of deleting it.');
    }
    throw err;
  }
  destroyImage(item.imagePublicId);
  ok(res, null, 'Menu item deleted');
});

// ----- Categories -----
exports.listCategories = asyncHandler(async (req, res) => ok(res, await FoodCategory.findAll({ order: [['sortOrder', 'ASC'], ['name', 'ASC']] })));

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description, sortOrder } = req.body;
  created(res, await FoodCategory.create({ name, description, sortOrder: sortOrder || 0 }), 'Category created');
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const cat = await FoodCategory.findByPk(req.params.id);
  if (!cat) throw ApiError.notFound('Category not found');
  const { name, description, sortOrder } = req.body;
  await cat.update({ name: name ?? cat.name, description: description ?? cat.description, sortOrder: sortOrder ?? cat.sortOrder });
  ok(res, cat, 'Category updated');
});

exports.removeCategory = asyncHandler(async (req, res) => {
  const cat = await FoodCategory.findByPk(req.params.id);
  if (!cat) throw ApiError.notFound('Category not found');
  if (await FoodItem.count({ where: { categoryId: cat.id } })) throw ApiError.conflict('Move or delete the items in this category first');
  await cat.destroy();
  ok(res, null, 'Category deleted');
});
