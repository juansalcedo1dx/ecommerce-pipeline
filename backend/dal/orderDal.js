// const { models } = require('./index');

// async function getAllOrders() {
//   return await models.order.findAll({
//     include: [
//       { model: models.customer, as: 'customer' },
//       { model: models.order_item, as: 'order_items' },
//     ],
//   });
// }

// async function getOrderById(id) {
//   return await models.order.findByPk(id, {
//     include: [
//       { model: models.customer, as: 'customer' },
//       {
//         model: models.order_item,
//         as: 'order_items',
//         include: [{ model: models.product, as: 'product' }],
//       },
//     ],
//   });
// }

// async function createOrder(data) {
//   return await models.order.create(data);
// }

// async function updateOrder(id, data) {
//   const order = await models.order.findByPk(id);
//   if (!order) return null;

//   await order.update(data);
//   return order;
// }

// async function deleteOrder(id) {
//   const order = await models.order.findByPk(id);
//   if (!order) return false;

//   await order.destroy();
//   return true;
// }

// module.exports = {
//   getAllOrders,
//   getOrderById,
//   createOrder,
//   updateOrder,
//   deleteOrder,
// };






// const crypto = require('crypto');
// const { models, sequelize } = require('./index');

// async function getAllOrders() {
//   return await models.order.findAll({
//     include: [
//       { model: models.customer, as: 'customer' },
//       {
//         model: models.order_item,
//         as: 'order_items',
//         include: [{ model: models.product, as: 'product' }],
//       },
//     ],
//   });
// }

// async function getOrderById(id) {
//   return await models.order.findByPk(id, {
//     include: [
//       { model: models.customer, as: 'customer' },
//       {
//         model: models.order_item,
//         as: 'order_items',
//         include: [{ model: models.product, as: 'product' }],
//       },
//     ],
//   });
// }

// async function getCustomerById(id) {
//   return await models.customer.findByPk(id);
// }

// async function getProductsByIds(productIds) {
//   return await models.product.findAll({
//     where: {
//       product_id: productIds,
//     },
//   });
// }

// async function createOrderWithItemsAndStock({ customer_id, status, total, items }) {
//   const transaction = await sequelize.transaction();

//   try {
//     const order = await models.order.create(
//       {
//         customer_id,
//         status,
//         total,
//       },
//       { transaction }
//     );

//     for (const item of items) {
//       await models.order_item.create(
//         {
//           order_item_id: crypto.randomUUID(),
//           order_id: order.order_id,
//           product_id: item.product_id,
//           quantity: item.quantity,
//           price: item.price,
//         },
//         { transaction }
//       );

//       const product = await models.product.findByPk(item.product_id, { transaction });

//       await product.update(
//         {
//           stock: Number(product.stock) - Number(item.quantity),
//         },
//         { transaction }
//       );
//     }

//     await transaction.commit();

//     return await getOrderById(order.order_id);
//   } catch (error) {
//     await transaction.rollback();
//     throw error;
//   }
// }

// async function createOrder(data) {
//   return await models.order.create(data);
// }

// async function updateOrder(id, data) {
//   const order = await models.order.findByPk(id);
//   if (!order) return null;

//   await order.update(data);
//   return order;
// }

// async function deleteOrder(id) {
//   const order = await models.order.findByPk(id);
//   if (!order) return false;

//   await order.destroy();
//   return true;
// }

// module.exports = {
//   getAllOrders,
//   getOrderById,
//   getCustomerById,
//   getProductsByIds,
//   createOrderWithItemsAndStock,
//   createOrder,
//   updateOrder,
//   deleteOrder,
// };





const crypto = require('crypto');
const { models, sequelize } = require('./index');

async function getAllOrders() {
  return await models.order.findAll({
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

async function getCustomerById(id) {
  return await models.customer.findByPk(id);
}

async function getProductsByIds(productIds) {
  return await models.product.findAll({
    where: {
      product_id: productIds,
    },
  });
}

async function createOrderWithItemsAndStock({ customer_id, status, total, items }) {
  const transaction = await sequelize.transaction();

  try {
    const order = await models.order.create(
      {
        customer_id,
        status,
        total,
      },
      { transaction }
    );

    for (const item of items) {
      await models.order_item.create(
        {
          order_item_id: crypto.randomUUID(),
          order_id: order.order_id,
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
        },
        { transaction }
      );

      const product = await models.product.findByPk(item.product_id, { transaction });

      await product.update(
        {
          stock: Number(product.stock) - Number(item.quantity),
        },
        { transaction }
      );
    }

    await transaction.commit();

    return await getOrderById(order.order_id);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function cancelOrderAndRestoreStock(orderId) {
  const transaction = await sequelize.transaction();

  try {
    const order = await models.order.findByPk(orderId, {
      include: [
        {
          model: models.order_item,
          as: 'order_items',
        },
      ],
      transaction,
    });

    if (!order) {
      await transaction.rollback();
      return null;
    }

    if (order.status === 'cancelled') {
      await transaction.commit();
      return order;
    }

    for (const item of order.order_items) {
      const product = await models.product.findByPk(item.product_id, { transaction });

      if (!product) {
        throw new Error(`Producto no encontrado para devolver stock: ${item.product_id}`);
      }

      await product.update(
        {
          stock: Number(product.stock) + Number(item.quantity),
        },
        { transaction }
      );
    }

    await order.update(
      {
        status: 'cancelled',
      },
      { transaction }
    );

    await transaction.commit();

    return await getOrderById(orderId);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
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
  getCustomerById,
  getProductsByIds,
  createOrderWithItemsAndStock,
  cancelOrderAndRestoreStock,
  createOrder,
  updateOrder,
  deleteOrder,
};