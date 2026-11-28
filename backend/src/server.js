// src/server.js
require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');
const { seedInitialData } = require('./seeders/initialData');

const PORT = Number(process.env.PORT) || 4000;

async function startServer() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedInitialData();

    app.listen(PORT, () => {
      console.log(`Sportiva Backend API (Express + Sequelize) berjalan di http://localhost:${PORT}/api/v1`);
    });
  } catch (err) {
    console.error('Gagal menjalankan server backend:', err);
    process.exit(1);
  }
}

startServer();
