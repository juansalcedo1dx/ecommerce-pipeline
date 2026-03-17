// const orderDal = require('../dal/orderDal');

// const ALLOWED_STATUSES = ['pending', 'paid', 'cancelled', 'shipped', 'completed'];

// function validateOrderData(data, isUpdate = false) {
//   const errors = [];

//   if (!isUpdate || data.customer_id !== undefined) {
//     if (!data.customer_id || typeof data.customer_id !== 'string') {
//       errors.push('customer_id es obligatorio');
//     }
//   }

//   if (data.status !== undefined && data.status !== null) {
//     if (typeof data.status !== 'string' || data.status.trim() === '') {
//       errors.push('status debe ser texto válido');
//     } else if (!ALLOWED_STATUSES.includes(data.status.trim().toLowerCase())) {
//       errors.push('status no es válido');
//     }
//   }

//   if (data.total !== undefined && data.total !== null) {
//     const total = Number(data.total);
//     if (isNaN(total) || total < 0) {
//       errors.push('total debe ser un número mayor o igual a 0');
//     }
//   }

//   return errors;
// }

// function normalizeOrderData(data) {
//   const normalized = { ...data };

//   if (normalized.status !== undefined && normalized.status !== null) {
//     normalized.status = normalized.status.trim().toLowerCase();
//   }

//   if (normalized.total !== undefined && normalized.total !== null) {
//     normalized.total = Number(normalized.total);
//   }

//   return normalized;
// }

// async function getAllOrders() {
//   return await orderDal.getAllOrders();
// }

// async function getOrderById(orderId) {
//   return await orderDal.getOrderById(orderId);
// }

// async function createOrder(data) {
//   const errors = validateOrderData(data);

//   if (errors.length > 0) {
//     const error = new Error('Datos de order inválidos');
//     error.statusCode = 400;
//     error.details = errors;
//     throw error;
//   }

//   const normalizedData = normalizeOrderData(data);
//   return await orderDal.createOrder(normalizedData);
// }

// async function updateOrder(orderId, data) {
//   const errors = validateOrderData(data, true);

//   if (errors.length > 0) {
//     const error = new Error('Datos de order inválidos');
//     error.statusCode = 400;
//     error.details = errors;
//     throw error;
//   }

//   const normalizedData = normalizeOrderData(data);
//   return await orderDal.updateOrder(orderId, normalizedData);
// }

// async function deleteOrder(orderId) {
//   return await orderDal.deleteOrder(orderId);
// }

// module.exports = {
//   getAllOrders,
//   getOrderById,
//   createOrder,
//   updateOrder,
//   deleteOrder,
// };


// const orderDal = require('../dal/orderDal');

// const ALLOWED_STATUSES = ['pending', 'paid', 'cancelled', 'shipped', 'completed'];

// function validateOrderData(data, isUpdate = false) {
//   const errors = [];

//   if (!isUpdate || data.customer_id !== undefined) {
//     if (!data.customer_id || typeof data.customer_id !== 'string') {
//       errors.push('customer_id es obligatorio');
//     }
//   }

//   if (isUpdate && data.status !== undefined && data.status !== null) {
//     if (typeof data.status !== 'string' || data.status.trim() === '') {
//       errors.push('status debe ser texto válido');
//     } else if (!ALLOWED_STATUSES.includes(data.status.trim().toLowerCase())) {
//       errors.push('status no es válido');
//     }
//   }

//   if (!isUpdate) {
//     if (!Array.isArray(data.items) || data.items.length === 0) {
//       errors.push('items es obligatorio y debe tener al menos un elemento');
//     } else {
//       data.items.forEach((item, index) => {
//         if (!item.product_id || typeof item.product_id !== 'string') {
//           errors.push(`items[${index}].product_id es obligatorio`);
//         }

//         const quantity = Number(item.quantity);
//         if (!Number.isInteger(quantity) || quantity <= 0) {
//           errors.push(`items[${index}].quantity debe ser un entero mayor que 0`);
//         }
//       });
//     }
//   }

//   return errors;
// }

// function normalizeOrderData(data, isUpdate = false) {
//   const normalized = { ...data };

//   if (normalized.status !== undefined && normalized.status !== null) {
//     normalized.status = normalized.status.trim().toLowerCase();
//   }

//   if (!isUpdate && Array.isArray(normalized.items)) {
//     normalized.items = normalized.items.map((item) => ({
//       product_id: item.product_id,
//       quantity: Number(item.quantity),
//     }));
//   }

//   return normalized;
// }

// async function getAllOrders() {
//   return await orderDal.getAllOrders();
// }

// async function getOrderById(orderId) {
//   return await orderDal.getOrderById(orderId);
// }

// async function createOrder(data) {
//   const errors = validateOrderData(data);

//   if (errors.length > 0) {
//     const error = new Error('Datos de order inválidos');
//     error.statusCode = 400;
//     error.details = errors;
//     throw error;
//   }

//   const normalizedData = normalizeOrderData(data);

//   const customer = await orderDal.getCustomerById(normalizedData.customer_id);
//   if (!customer) {
//     const error = new Error('Customer no encontrado');
//     error.statusCode = 404;
//     error.details = [];
//     throw error;
//   }

//   const productIds = normalizedData.items.map((item) => item.product_id);
//   const products = await orderDal.getProductsByIds(productIds);

//   const productMap = new Map(
//     products.map((product) => [product.product_id, product])
//   );

//   const businessErrors = [];

//   for (const item of normalizedData.items) {
//     const product = productMap.get(item.product_id);

//     if (!product) {
//       businessErrors.push(`Producto no encontrado: ${item.product_id}`);
//       continue;
//     }

//     if (Number(product.stock) < item.quantity) {
//       businessErrors.push(
//         `Stock insuficiente para ${product.name}. Disponible: ${product.stock}, solicitado: ${item.quantity}`
//       );
//     }
//   }

//   if (businessErrors.length > 0) {
//     const error = new Error('No se pudo crear la order');
//     error.statusCode = 400;
//     error.details = businessErrors;
//     throw error;
//   }

//   const itemsWithPrice = normalizedData.items.map((item) => {
//     const product = productMap.get(item.product_id);

//     return {
//       product_id: item.product_id,
//       quantity: item.quantity,
//       price: Number(product.price),
//     };
//   });

//   const total = itemsWithPrice.reduce((sum, item) => {
//     return sum + item.price * item.quantity;
//   }, 0);

//   return await orderDal.createOrderWithItemsAndStock({
//     customer_id: normalizedData.customer_id,
//     status: normalizedData.status || 'pending',
//     total,
//     items: itemsWithPrice,
//   });
// }

// async function updateOrder(orderId, data) {
//   const errors = validateOrderData(data, true);

//   if (errors.length > 0) {
//     const error = new Error('Datos de order inválidos');
//     error.statusCode = 400;
//     error.details = errors;
//     throw error;
//   }

//   const normalizedData = normalizeOrderData(data, true);
//   return await orderDal.updateOrder(orderId, normalizedData);
// }

// async function deleteOrder(orderId) {
//   return await orderDal.deleteOrder(orderId);
// }

// module.exports = {
//   getAllOrders,
//   getOrderById,
//   createOrder,
//   updateOrder,
//   deleteOrder,
// };





// const orderDal = require('../dal/orderDal');

// const ALLOWED_STATUSES = ['pending', 'paid', 'cancelled', 'shipped', 'completed'];

// function validateOrderData(data, isUpdate = false) {
//   const errors = [];

//   if (!isUpdate || data.customer_id !== undefined) {
//     if (!data.customer_id || typeof data.customer_id !== 'string') {
//       errors.push('customer_id es obligatorio');
//     }
//   }

//   if (isUpdate) {
//     const allowedUpdateFields = ['status'];
//     const receivedFields = Object.keys(data);

//     const invalidFields = receivedFields.filter(
//       (field) => !allowedUpdateFields.includes(field)
//     );

//     if (invalidFields.length > 0) {
//       errors.push(`En update solo se permite modificar: status`);
//     }

//     if (data.status === undefined) {
//       errors.push('status es obligatorio en update');
//     }
//   }

//   if (data.status !== undefined && data.status !== null) {
//     if (typeof data.status !== 'string' || data.status.trim() === '') {
//       errors.push('status debe ser texto válido');
//     } else if (!ALLOWED_STATUSES.includes(data.status.trim().toLowerCase())) {
//       errors.push('status no es válido');
//     }
//   }

//   if (!isUpdate) {
//     if (!Array.isArray(data.items) || data.items.length === 0) {
//       errors.push('items es obligatorio y debe tener al menos un elemento');
//     } else {
//       data.items.forEach((item, index) => {
//         if (!item.product_id || typeof item.product_id !== 'string') {
//           errors.push(`items[${index}].product_id es obligatorio`);
//         }

//         const quantity = Number(item.quantity);
//         if (!Number.isInteger(quantity) || quantity <= 0) {
//           errors.push(`items[${index}].quantity debe ser un entero mayor que 0`);
//         }
//       });
//     }
//   }

//   return errors;
// }

// function normalizeOrderData(data, isUpdate = false) {
//   const normalized = { ...data };

//   if (normalized.status !== undefined && normalized.status !== null) {
//     normalized.status = normalized.status.trim().toLowerCase();
//   }

//   if (!isUpdate && Array.isArray(normalized.items)) {
//     normalized.items = normalized.items.map((item) => ({
//       product_id: item.product_id,
//       quantity: Number(item.quantity),
//     }));
//   }

//   return normalized;
// }

// async function getAllOrders() {
//   return await orderDal.getAllOrders();
// }

// async function getOrderById(orderId) {
//   return await orderDal.getOrderById(orderId);
// }

// async function createOrder(data) {
//   const errors = validateOrderData(data);

//   if (errors.length > 0) {
//     const error = new Error('Datos de order inválidos');
//     error.statusCode = 400;
//     error.details = errors;
//     throw error;
//   }

//   const normalizedData = normalizeOrderData(data);

//   const customer = await orderDal.getCustomerById(normalizedData.customer_id);
//   if (!customer) {
//     const error = new Error('Customer no encontrado');
//     error.statusCode = 404;
//     error.details = [];
//     throw error;
//   }

//   const productIds = normalizedData.items.map((item) => item.product_id);
//   const products = await orderDal.getProductsByIds(productIds);

//   const productMap = new Map(
//     products.map((product) => [product.product_id, product])
//   );

//   const businessErrors = [];

//   for (const item of normalizedData.items) {
//     const product = productMap.get(item.product_id);

//     if (!product) {
//       businessErrors.push(`Producto no encontrado: ${item.product_id}`);
//       continue;
//     }

//     if (Number(product.stock) < item.quantity) {
//       businessErrors.push(
//         `Stock insuficiente para ${product.name}. Disponible: ${product.stock}, solicitado: ${item.quantity}`
//       );
//     }
//   }

//   if (businessErrors.length > 0) {
//     const error = new Error('No se pudo crear la order');
//     error.statusCode = 400;
//     error.details = businessErrors;
//     throw error;
//   }

//   const itemsWithPrice = normalizedData.items.map((item) => {
//     const product = productMap.get(item.product_id);

//     return {
//       product_id: item.product_id,
//       quantity: item.quantity,
//       price: Number(product.price),
//     };
//   });

//   const total = itemsWithPrice.reduce((sum, item) => {
//     return sum + item.price * item.quantity;
//   }, 0);

//   return await orderDal.createOrderWithItemsAndStock({
//     customer_id: normalizedData.customer_id,
//     status: normalizedData.status || 'pending',
//     total,
//     items: itemsWithPrice,
//   });
// }

// async function updateOrder(orderId, data) {
//   const errors = validateOrderData(data, true);

//   if (errors.length > 0) {
//     const error = new Error('Datos de order inválidos');
//     error.statusCode = 400;
//     error.details = errors;
//     throw error;
//   }

//   const normalizedData = normalizeOrderData(data, true);

//   return await orderDal.updateOrder(orderId, {
//     status: normalizedData.status,
//   });
// }

// async function deleteOrder(orderId) {
//   return await orderDal.deleteOrder(orderId);
// }

// module.exports = {
//   getAllOrders,
//   getOrderById,
//   createOrder,
//   updateOrder,
//   deleteOrder,
// };







const orderDal = require('../dal/orderDal');

const ALLOWED_STATUSES = ['pending', 'paid', 'cancelled', 'shipped', 'completed'];

function validateOrderData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.customer_id !== undefined) {
    if (!data.customer_id || typeof data.customer_id !== 'string') {
      errors.push('customer_id es obligatorio');
    }
  }

  if (isUpdate) {
    const allowedUpdateFields = ['status'];
    const receivedFields = Object.keys(data);

    const invalidFields = receivedFields.filter(
      (field) => !allowedUpdateFields.includes(field)
    );

    if (invalidFields.length > 0) {
      errors.push('En update solo se permite modificar: status');
    }

    if (data.status === undefined) {
      errors.push('status es obligatorio en update');
    }
  }

  if (data.status !== undefined && data.status !== null) {
    if (typeof data.status !== 'string' || data.status.trim() === '') {
      errors.push('status debe ser texto válido');
    } else if (!ALLOWED_STATUSES.includes(data.status.trim().toLowerCase())) {
      errors.push('status no es válido');
    }
  }

  if (!isUpdate) {
    if (!Array.isArray(data.items) || data.items.length === 0) {
      errors.push('items es obligatorio y debe tener al menos un elemento');
    } else {
      data.items.forEach((item, index) => {
        if (!item.product_id || typeof item.product_id !== 'string') {
          errors.push(`items[${index}].product_id es obligatorio`);
        }

        const quantity = Number(item.quantity);
        if (!Number.isInteger(quantity) || quantity <= 0) {
          errors.push(`items[${index}].quantity debe ser un entero mayor que 0`);
        }
      });
    }
  }

  return errors;
}

function normalizeOrderData(data, isUpdate = false) {
  const normalized = { ...data };

  if (normalized.status !== undefined && normalized.status !== null) {
    normalized.status = normalized.status.trim().toLowerCase();
  }

  if (!isUpdate && Array.isArray(normalized.items)) {
    normalized.items = normalized.items.map((item) => ({
      product_id: item.product_id,
      quantity: Number(item.quantity),
    }));
  }

  return normalized;
}

async function getAllOrders() {
  return await orderDal.getAllOrders();
}

async function getOrderById(orderId) {
  return await orderDal.getOrderById(orderId);
}

async function createOrder(data) {
  const errors = validateOrderData(data);

  if (errors.length > 0) {
    const error = new Error('Datos de order inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = normalizeOrderData(data);

  const customer = await orderDal.getCustomerById(normalizedData.customer_id);
  if (!customer) {
    const error = new Error('Customer no encontrado');
    error.statusCode = 404;
    error.details = [];
    throw error;
  }

  const productIds = normalizedData.items.map((item) => item.product_id);
  const products = await orderDal.getProductsByIds(productIds);

  const productMap = new Map(
    products.map((product) => [product.product_id, product])
  );

  const businessErrors = [];

  for (const item of normalizedData.items) {
    const product = productMap.get(item.product_id);

    if (!product) {
      businessErrors.push(`Producto no encontrado: ${item.product_id}`);
      continue;
    }

    if (Number(product.stock) < item.quantity) {
      businessErrors.push(
        `Stock insuficiente para ${product.name}. Disponible: ${product.stock}, solicitado: ${item.quantity}`
      );
    }
  }

  if (businessErrors.length > 0) {
    const error = new Error('No se pudo crear la order');
    error.statusCode = 400;
    error.details = businessErrors;
    throw error;
  }

  const itemsWithPrice = normalizedData.items.map((item) => {
    const product = productMap.get(item.product_id);

    return {
      product_id: item.product_id,
      quantity: item.quantity,
      price: Number(product.price),
    };
  });

  const total = itemsWithPrice.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  return await orderDal.createOrderWithItemsAndStock({
    customer_id: normalizedData.customer_id,
    status: normalizedData.status || 'pending',
    total,
    items: itemsWithPrice,
  });
}

async function updateOrder(orderId, data) {
  const errors = validateOrderData(data, true);

  if (errors.length > 0) {
    const error = new Error('Datos de order inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = normalizeOrderData(data, true);

  if (normalizedData.status === 'cancelled') {
    const cancelledOrder = await orderDal.cancelOrderAndRestoreStock(orderId);

    if (!cancelledOrder) {
      return null;
    }

    return cancelledOrder;
  }

  return await orderDal.updateOrder(orderId, {
    status: normalizedData.status,
  });
}

async function deleteOrder(orderId) {
  return await orderDal.deleteOrder(orderId);
}

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  deleteOrder,
};


