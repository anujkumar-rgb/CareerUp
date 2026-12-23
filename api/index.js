// Vercel Serverless Entry Point for the CareerUp Express API.
// Connects to MongoDB Atlas once per warm lambda instance and delegates all /api/* traffic to Express.
import mongoose from 'mongoose';
import app from '../server/src/index.js';
import { config } from '../server/src/config.js';
import { ensureSeeded } from '../server/src/seed.js';

let readyPromise = null;

async function ensureConnected() {
  if (mongoose.connection.readyState === 1) return;
  if (!readyPromise) {
    readyPromise = mongoose
      .connect(config.mongoUri)
      .then(async () => {
        if (config.seedOnStart) await ensureSeeded();
      })
      .catch((err) => {
        readyPromise = null;
        throw err;
      });
  }
  await readyPromise;
}

export default async function handler(req, res) {
  await ensureConnected();
  return app(req, res);
}
