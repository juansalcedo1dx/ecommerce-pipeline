const { models } = require('./index');

async function getAllCustomers() {
  return await models.customer.findAll();
}

async function getCustomerById(id) {
  return await models.customer.findByPk(id);
}

async function createCustomer(data) {
  return await models.customer.create(data);
}

async function updateCustomer(id, data) {
  const customer = await models.customer.findByPk(id);
  if (!customer) return null;

  await customer.update(data);
  return customer;
}

async function deleteCustomer(id) {
  const customer = await models.customer.findByPk(id);
  if (!customer) return false;

  await customer.destroy();
  return true;
}

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};