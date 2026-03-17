const { models } = require('./index');

async function getAllOrders() {
  return await models.order.findAll({
    include: [
      { model: models.customer, as: 'customer' },
      { model: models.order_item, as: 'order_items' },
    ],
  });
}

async function getOrderById(id) {
  return await models.order.findByPk(id, {
    include: [
      { model: models.customer, as: 'customer' },
      {
        model: models.order_item,
        as: 'order_items',
        include: [{ model: models.product, as: 'product' }],
      },
    ],
  });
}

async function createOrder(data) {
  return await models.order.create(data);
}

async function updateOrder(id, data) {
  const order = await models.order.findByPk(id);
  if (!order) return null;

  await order.update(data);
  return order;
}

async function deleteOrder(id) {
  const order = await models.order.findByPk(id);
  if (!order) return false;

  await order.destroy();
  return true;
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
};