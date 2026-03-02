require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Asset = require('../models/Asset');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI is required in .env');
  process.exit(1);
}

const USERS = [
  { name: 'Super Admin', email: 'admin@example.com', password: 'admin123', role: 'SUPERADMIN' },
  { name: 'Alice Manager', email: 'alice@example.com', password: 'password123', role: 'MANAGER' },
  { name: 'Bob Manager', email: 'bob@example.com', password: 'password123', role: 'MANAGER' },
  { name: 'Carol IT', email: 'carol@example.com', password: 'password123', role: 'ITTEAM' },
  { name: 'Dave IT', email: 'dave@example.com', password: 'password123', role: 'ITTEAM' },
  { name: 'Eve User', email: 'eve@example.com', password: 'password123', role: 'USER' },
  { name: 'Frank User', email: 'frank@example.com', password: 'password123', role: 'USER' },
  { name: 'Grace User', email: 'grace@example.com', password: 'password123', role: 'USER' },
  { name: 'Henry User', email: 'henry@example.com', password: 'password123', role: 'USER' },
  { name: 'Ivy User', email: 'ivy@example.com', password: 'password123', role: 'USER' },
];

const ASSET_TYPES = ['monitor', 'laptop', 'printer', 'phone'];
const ASSET_STATUS = ['available', 'assigned', 'under-repair'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

async function seed() {
  await mongoose.connect(MONGO_URI);

  const existingUsers = await User.countDocuments();
  if (existingUsers >= 10) {
    console.log('Users already seeded. Skipping.');
  } else {
    for (const u of USERS) {
      const found = await User.findOne({ email: u.email });
      if (!found) {
        await User.create(u);
        console.log('Created user:', u.email);
      }
    }
    console.log('Users seeding done.');
  }

  const users = await User.find().select('_id');
  const existingAssets = await Asset.countDocuments();
  if (existingAssets >= 50) {
    console.log('Assets already seeded. Skipping.');
  } else {
    const types = ['monitor', 'laptop', 'printer', 'phone'];
    const names = {
      monitor: ['Dell P2419H', 'LG 27UK850', 'HP M24f', 'Acer K242HYL', 'Samsung S24R350'],
      laptop: ['MacBook Pro', 'Dell XPS 15', 'HP Pavilion', 'Lenovo ThinkPad', 'ASUS VivoBook'],
      printer: ['HP LaserJet', 'Canon Pixma', 'Epson EcoTank', 'Brother HL-L2350', 'Xerox WorkCentre'],
      phone: ['iPhone 14', 'Samsung Galaxy S23', 'Google Pixel 7', 'OnePlus 11', 'Motorola Edge'],
    };
    for (let i = 1; i <= 50; i++) {
      const serial = `SN-${String(i).padStart(5, '0')}`;
      const found = await Asset.findOne({ serialNumber: serial });
      if (!found) {
        const assetType = types[(i - 1) % types.length];
        const nameList = names[assetType];
        const assetName = nameList[(i - 1) % nameList.length];
        const warrantyDate = i <= 15
          ? addDays(new Date(), -Math.floor(Math.random() * 365))
          : addDays(new Date(), Math.floor(Math.random() * 730) + 90);
        const status = randomItem(ASSET_STATUS);
        const assignedTo = status === 'assigned' && users.length > 0
          ? users[Math.floor(Math.random() * users.length)]._id
          : null;
        await Asset.create({
          assetName,
          assetType,
          serialNumber: serial,
          warrantyDate,
          status: assignedTo ? 'assigned' : status,
          assignedTo,
        });
      }
    }
    console.log('Created 50 assets.');
  }

  console.log('Seed complete.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
