const customerDal = require('../dal/customerDal');

function validateCustomerData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.name !== undefined) {
    if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
      errors.push('El nombre es obligatorio');
    }
  }

  if (!isUpdate || data.email !== undefined) {
    const email = data.email;

    if (!email || typeof email !== 'string' || email.trim() === '') {
      errors.push('El email es obligatorio');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        errors.push('El email no tiene un formato válido');
      }
    }
  }

  if (data.phone !== undefined && data.phone !== null) {
    if (typeof data.phone !== 'string') {
      errors.push('El teléfono debe ser texto');
    }
  }

  return errors;
}

function normalizeCustomerData(data) {
  const normalized = { ...data };

  if (normalized.name !== undefined && normalized.name !== null) {
    normalized.name = normalized.name.trim();
  }

  if (normalized.email !== undefined && normalized.email !== null) {
    normalized.email = normalized.email.trim().toLowerCase();
  }

  if (normalized.phone !== undefined && normalized.phone !== null) {
    normalized.phone = normalized.phone.trim();
  }

  return normalized;
}

async function getAllCustomers() {
  return await customerDal.getAllCustomers();
}

async function getCustomerById(customerId) {
  return await customerDal.getCustomerById(customerId);
}

async function createCustomer(data) {
  const errors = validateCustomerData(data);

  if (errors.length > 0) {
    const error = new Error('Datos de customer inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = normalizeCustomerData(data);
  return await customerDal.createCustomer(normalizedData);
}

async function updateCustomer(customerId, data) {
  const errors = validateCustomerData(data, true);

  if (errors.length > 0) {
    const error = new Error('Datos de customer inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = normalizeCustomerData(data);
  return await customerDal.updateCustomer(customerId, normalizedData);
}

async function deleteCustomer(customerId) {
  return await customerDal.deleteCustomer(customerId);
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
