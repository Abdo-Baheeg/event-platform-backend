const mongoose = require('mongoose');

/**
 * Connect to MongoDB.
 * Expects MONGO_URI to already be loaded in process.env (dotenv called in bin/www).
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('[db] ✖  MONGO_URI is not set in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('[db] ✔  Connected to MongoDB');
  } catch (err) {
    console.error('[db] ✖  Initial connection failed:', err.message);
    process.exit(1);
  }
}

// ── Connection event listeners ───────────────────────────────────────
mongoose.connection.on('error', (err) => {
  console.error('[db] Connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('[db] Disconnected from MongoDB');
});

// ── Graceful shutdown ────────────────────────────────────────────────
async function closeDB() {
  await mongoose.connection.close();
  console.log('[db] Connection closed gracefully');
}

process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeDB();
  process.exit(0);
});

module.exports = { connectDB, closeDB };
