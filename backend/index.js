import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { createApp } from './src/createApp.js';
import User from './src/models/User.js';

let connection;
async function connectDatabase() {
  if (!connection) {
    if (!process.env.MONGODB_URI) throw new Error('Missing database configuration');
    connection = mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'comp3123_assignment2', serverSelectionTimeoutMS: 10000, maxPoolSize: 5
    }).then(async () => { await User.init(); });
    connection.catch(() => { connection = undefined; });
  }
  await connection;
}
const app = express();
app.disable('x-powered-by');
app.use(createApp({
  secret: process.env.JWT_SECRET,
  expiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
  connectDatabase
}));
export default app;
