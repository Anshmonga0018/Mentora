import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config({ path: '../.env' });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const users = await User.find({}).select('email authProvider');
  console.log(users);
  process.exit(0);
}
run();
