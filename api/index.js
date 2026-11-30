// api/index.js — Vercel Serverless entrypoint untuk Sportiva Backend API
let cachedApp = null;
let initPromise = null;

async function getReadyApp() {
  if (!cachedApp) {
    cachedApp = require('../backend/src/app');
  }

  if (!initPromise) {
    initPromise = (async () => {
      const { sequelize } = require('../backend/src/models');
      const { seedInitialData } = require('../backend/src/seeders/initialData');
      await sequelize.authenticate();
      await sequelize.sync();
      await seedInitialData();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  await initPromise;
  return cachedApp;
}

module.exports = async (req, res) => {
  try {
    const app = await getReadyApp();
    return app(req, res);
  } catch (err) {
    console.error('Vercel API init error:', err);
    return res.status(500).json({
      error: {
        code: 'FUNCTION_INIT_ERROR',
        message: err?.message || 'Gagal menginisialisasi backend Sportiva.',
      },
    });
  }
};
