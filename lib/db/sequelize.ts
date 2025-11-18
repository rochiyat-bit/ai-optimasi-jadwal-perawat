import { Sequelize } from 'sequelize';

const env = process.env.NODE_ENV || 'development';
const config = require('./config.js')[env];

let sequelize: Sequelize;

if (config.url) {
  sequelize = new Sequelize(config.url, {
    dialect: config.dialect,
    logging: config.logging,
    pool: config.pool,
    dialectOptions: config.dialectOptions
  });
} else {
  throw new Error('Database URL is not defined');
}

export default sequelize;

// Test connection
export async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    return false;
  }
}
