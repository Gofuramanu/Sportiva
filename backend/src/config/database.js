// src/config/database.js
const path = require('path');
const fs = require('fs');
const { Sequelize } = require('sequelize');

const connectionUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const dialect = connectionUrl ? 'postgres' : (process.env.DB_DIALECT || 'sqlite');

let sequelize;

if (connectionUrl) {
  const isLocalHost =
    connectionUrl.includes('localhost') || connectionUrl.includes('127.0.0.1');
  const useSsl = process.env.DB_SSL !== 'false' && !isLocalHost;

  sequelize = new Sequelize(connectionUrl, {
    dialect: 'postgres',
    dialectModule: require('pg'),
    logging: false,
    pool: {
      max: 5,
      min: 0,
      idle: 10000,
      acquire: 30000,
    },
    dialectOptions: useSsl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
  });
} else if (dialect === 'sqlite') {
  const defaultStorage = process.env.VERCEL
    ? '/tmp/sportiva.sqlite'
    : path.resolve(__dirname, '../../data/sportiva.sqlite');

  const storagePath = process.env.DB_STORAGE
    ? path.resolve(process.cwd(), process.env.DB_STORAGE)
    : defaultStorage;

  fs.mkdirSync(path.dirname(storagePath), { recursive: true });

  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false,
  });
} else {
  const isLocalHost =
    !process.env.DB_HOST ||
    process.env.DB_HOST === 'localhost' ||
    process.env.DB_HOST === '127.0.0.1';
  const useSsl = process.env.DB_SSL === 'true' || (!isLocalHost && process.env.DB_SSL !== 'false');

  sequelize = new Sequelize(
    process.env.DB_NAME || 'sportiva_db',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || (dialect === 'mysql' ? 3306 : 5432),
      dialect,
      logging: false,
      dialectOptions:
        dialect === 'postgres' && useSsl
          ? {
              ssl: {
                require: true,
                rejectUnauthorized: false,
              },
            }
          : {},
    }
  );
}

module.exports = sequelize;
