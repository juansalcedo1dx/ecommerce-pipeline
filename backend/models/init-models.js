var DataTypes = require("sequelize").DataTypes;
var _customer = require("./customer");
var _order = require("./order");
var _order_item = require("./order_item");
var _product = require("./product");

function initModels(sequelize) {
  var customer = _customer(sequelize, DataTypes);
  var order = _order(sequelize, DataTypes);
  var order_item = _order_item(sequelize, DataTypes);
  var product = _product(sequelize, DataTypes);

  order.belongsTo(customer, { as: "customer", foreignKey: "customer_id"});
  customer.hasMany(order, { as: "orders", foreignKey: "customer_id"});
  order_item.belongsTo(order, { as: "order", foreignKey: "order_id"});
  order.hasMany(order_item, { as: "order_items", foreignKey: "order_id"});
  order_item.belongsTo(product, { as: "product", foreignKey: "product_id"});
  product.hasMany(order_item, { as: "order_items", foreignKey: "product_id"});

  return {
    customer,
    order,
    order_item,
    product,
  };
}
module.exports = initModels;
module.exports.initModels = initModels;
module.exports.default = initModels;
