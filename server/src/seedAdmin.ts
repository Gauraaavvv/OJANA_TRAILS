import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db';
import { AdminUser } from './models/AdminUser';

dotenv.config();

async function seedAdmin(): Promise<void> {
  const email = (process.env.ADMIN_EMAIL || 'admin@ojanatrails.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'OjanaAdmin@2026';
  const name = process.env.ADMIN_NAME || 'Ojana Concierge';

  try {
    await connectDatabase();

    const existing = await AdminUser.findOne({ email });
    const passwordHash = await bcrypt.hash(password, 12);

    if (existing) {
      existing.passwordHash = passwordHash;
      existing.name = name;
      await existing.save();
      console.log(`Updated admin user: ${email}`);
    } else {
      await AdminUser.create({ email, passwordHash, name });
      console.log(`Created admin user: ${email}`);
    }
  } catch (error) {
    console.error('Admin seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
