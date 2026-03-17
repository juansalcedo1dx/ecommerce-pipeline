const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('ecomm_uno', 'ecommerce_user', 'cami1', {
  host: 'localhost',
  port: 5432,
  dialect: 'postgres',
  logging: false,
});

module.exports = sequelize;