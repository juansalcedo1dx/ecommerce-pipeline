const { models } = require('./index');

async function getAllProducts() {
  return await models.product.findAll();
}

async function getProductById(id) {
  return await models.product.findByPk(id);
}

async function createProduct(data) {
  return await models.product.create(data);
}

async function updateProduct(id, data) {
  const product = await models.product.findByPk(id);
  if (!product) return null;

  await product.update(data);
  return product;
}

async function deleteProduct(id) {
  const product = await models.product.findByPk(id);
  if (!product) return false;

  await product.destroy();
  return true;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};