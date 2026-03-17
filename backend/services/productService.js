const productDal = require('../dal/productDal');

function validateProductData(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate || data.name !== undefined) {
    if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
      errors.push('El nombre del producto es obligatorio');
    }
  }

  if (!isUpdate || data.price !== undefined) {
    if (data.price == null || isNaN(Number(data.price)) || Number(data.price) <= 0) {
      errors.push('El precio debe ser un número mayor que 0');
    }
  }

  return errors;
}

async function getAllProducts() {
  return await productDal.getAllProducts();
}

async function getProductById(id) {
  return await productDal.getProductById(id);
}

async function createProduct(data) {
  const errors = validateProductData(data);

  if (errors.length > 0) {
    const error = new Error('Datos de producto inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = {
    ...data,
    name: data.name.trim(),
    price: Number(data.price),
  };

  return await productDal.createProduct(normalizedData);
}

async function updateProduct(id, data) {
  const errors = validateProductData(data, true);

  if (errors.length > 0) {
    const error = new Error('Datos de producto inválidos');
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }

  const normalizedData = { ...data };

  if (normalizedData.name !== undefined) {
    normalizedData.name = normalizedData.name.trim();
  }

  if (normalizedData.price !== undefined) {
    normalizedData.price = Number(normalizedData.price);
  }

  return await productDal.updateProduct(id, normalizedData);
}

async function deleteProduct(id) {
  return await productDal.deleteProduct(id);
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
