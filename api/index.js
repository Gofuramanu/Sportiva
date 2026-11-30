// api/index.js — Vercel Serverless entrypoint untuk Sportiva Backend API
const app = require('../backend/src/app');
const { sequelize } = require('../backend/src/models');
const { seedInitialData } = require('../backend/src/seeders/initialData');

let initPromise = null;

async function ensureDatabaseReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await sequelize.authenticate();
      await sequelize.sync();
      await seedInitialData();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

module.exports = async (req, res) => {
  try {
    await ensureDatabaseReady();
    return app(req, res);
  } catch (err) {
    console.error('Vercel API init error:', err);
    return res.status(500).json({
      error: {
        code: 'DATABASE_INIT_ERROR',
        message: err?.message || 'Gagal menginisialisasi koneksi database.',
      },
    });
  }
};
