const orderDal = require('../dal/orderDal');

const ALLOWED_STATUSES = ['pending', 'paid', 'cancelled', 'shipped', 'completed'];

function validateOrderData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.customer_id !== undefined) {
    if (!data.customer_id || typeof data.customer_id !== 'string') {
      errors.push('customer_id es obligatorio');
    }
  }

  if (data.status !== undefined && data.status !== null) {
    if (typeof data.status !== 'string' || data.status.trim() === '') {
      errors.push('status debe ser texto válido');
    } else if (!ALLOWED_STATUSES.includes(data.status.trim().toLowerCase())) {
      errors.push('status no es válido');
    }
  }

  if (data.total !== undefined && data.total !== null) {
    const total = Number(data.total);
    if (isNaN(total) || total < 0) {
      errors.push('total debe ser un número mayor o igual a 0');
    }
  }

  return errors;
}

function normalizeOrderData(data) {
  const normalized = { ...data };

  if (normalized.status !== undefined && normalized.status !== null) {
    normalized.status = normalized.status.trim().toLowerCase();
  }

  if (normalized.total !== undefined && normalized.total !== null) {
    normalized.total = Number(normalized.total);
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
  return await orderDal.createOrder(normalizedData);
}

async function updateOrder(orderId, data) {
  const errors = validateOrderData(data, true);

  if (errors.length > 0) {
    const error = new Error('Datos de order inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = normalizeOrderData(data);
  return await orderDal.updateOrder(orderId, normalizedData);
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
