import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';
import { connectMongoDB } from '../db/mongoose.js';
import { User } from '../models/User.js';

const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || 'SkillBridge Administrator';

async function createAdmin(): Promise<void> {
  if (!email || !password) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD before running this command.');
  }

  if (password.length < 12) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
  }

  await connectMongoDB();

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    if (existingUser.role !== 'admin') {
      throw new Error(`An existing non-admin account uses ${email}. Choose another email.`);
    }
    console.log(`An admin account already exists for ${email}.`);
    return;
  }

  await User.create({
    id: `u-${uuidv4()}`,
    name,
    email,
    password_hash: bcrypt.hashSync(password, 12),
    role: 'admin',
    status: 'active',
    created_at: new Date().toISOString(),
  });

  console.log(`Admin account created for ${email}.`);
}

createAdmin()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
