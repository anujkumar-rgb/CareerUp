// Vercel Serverless Entry Point for the CareerUp Express API.
// Uses server/src/index.js's connectDatabase() so the exact same Mongoose instance as all models is connected.
import app, { connectDatabase } from '../server/src/index.js';

export default async function handler(req, res) {
  await connectDatabase();
  return app(req, res);
}
