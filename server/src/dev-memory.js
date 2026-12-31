// Zero-install development mode: starts a throw-away-but-persistent MongoDB (mongodb-memory-server)
// and then the normal API. Use `npm run dev:memory` when you don't have MongoDB installed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const here = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(here, '../.mongo-data');
fs.mkdirSync(dbPath, { recursive: true });

const mongod = await MongoMemoryServer.create({
  instance: { dbPath, storageEngine: 'wiredTiger', launchTimeout: 30000 },
});
process.env.MONGODB_URI = `${mongod.getUri()}careerup`;
console.log('Using embedded MongoDB (data kept in server/.mongo-data)');

const { start } = await import('./index.js');
await start();

const stop = async () => { await mongod.stop(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
