const sequelize = require('../config');
const initModels = require('../models/init-models');

const models = initModels(sequelize);

module.exports = {
  sequelize,
  models,
};