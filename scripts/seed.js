require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI is required in .env. Example: mongodb+srv://user:pass@cluster.mongodb.net/assetManagementDB');
  process.exit(1);
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  const existing = await User.findOne({ role: 'SUPERADMIN' });
  if (existing) {
    console.log('SuperAdmin already exists:', existing.email);
    process.exit(0);
    return;
  }
  const admin = await User.create({
    name: 'Super Admin',
    email: 'admin@example.com',
    password: 'admin123',
    role: 'SUPERADMIN',
  });
  console.log('Created SUPERADMIN:', admin.email, '(password: admin123)');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
