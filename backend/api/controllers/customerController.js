const customerService = require('../../services/customerService');

async function listCustomers(req, res) {
  try {
    const customers = await customerService.getAllCustomers();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getCustomer(req, res) {
  try {
    const { id } = req.params;
    const customer = await customerService.getCustomerById(id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer no encontrado' });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function createCustomer(req, res) {
  try {
    const customer = await customerService.createCustomer(req.body);
    res.status(201).json(customer);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
        details: error.details || [],
      });
    }

    res.status(500).json({ error: error.message });
  }
}

async function updateCustomer(req, res) {
  try {
    const { id } = req.params;
    const customer = await customerService.updateCustomer(id, req.body);

    if (!customer) {
      return res.status(404).json({ message: 'Customer no encontrado' });
    }

    res.json(customer);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message,
        details: error.details || [],
      });
    }

    res.status(500).json({ error: error.message });
  }
}

async function deleteCustomer(req, res) {
  try {
    const { id } = req.params;
    const deleted = await customerService.deleteCustomer(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Customer no encontrado' });
    }

    res.json({ message: 'Customer eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
