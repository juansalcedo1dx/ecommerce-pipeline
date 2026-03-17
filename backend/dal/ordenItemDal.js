const { models } = require('./index');

async function getAllOrderItems() {
  return await models.order_item.findAll();
}

async function getOrderItemById(id) {
  return await models.order_item.findByPk(id);
}

async function createOrderItem(data) {
  return await models.order_item.create(data);
}

async function updateOrderItem(id, data) {
  const item = await models.order_item.findByPk(id);
  if (!item) return null;

  await item.update(data);
  return item;
}

async function deleteOrderItem(id) {
  const item = await models.order_item.findByPk(id);
  if (!item) return false;

  await item.destroy();
  return true;
}

module.exports = {
  getAllOrderItems,
  getOrderItemById,
  createOrderItem,
  updateOrderItem,
  deleteOrderItem,
};