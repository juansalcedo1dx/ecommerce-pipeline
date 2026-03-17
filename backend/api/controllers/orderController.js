const orderService = require('../../services/orderService');

async function listOrders(req, res) {
  try {
    const orders = await orderService.getAllOrders();
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function getOrder(req, res) {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);

    if (!order) {
      return res.status(404).json({ message: 'Order no encontrada' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

async function createOrder(req, res) {
  try {
    const order = await orderService.createOrder(req.body);
    res.status(201).json(order);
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

async function updateOrder(req, res) {
  try {
    const { id } = req.params;
    const order = await orderService.updateOrder(id, req.body);

    if (!order) {
      return res.status(404).json({ message: 'Order no encontrada' });
    }

    res.json(order);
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

async function deleteOrder(req, res) {
  try {
    const { id } = req.params;
    const deleted = await orderService.deleteOrder(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Order no encontrada' });
    }

    res.json({ message: 'Order eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {
  listOrders,
  getOrder,
  createOrder,
  updateOrder,
  deleteOrder,
};
