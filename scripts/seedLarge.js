require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Asset = require('../models/Asset');
const Ticket = require('../models/Ticket');

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI missing');
  process.exit(1);
}

const ROLES = ['SUPERADMIN', 'MANAGER', 'ITTEAM', 'USER'];
const ASSET_TYPES = ['monitor', 'laptop', 'printer', 'phone'];
const ASSET_STATUS = ['available', 'assigned', 'under-repair'];
const REQUEST_TYPES = ['NEW', 'REPAIR', 'RETURN'];
const TICKET_STATUS = ['PENDING', 'APPROVED', 'DELIVERED', 'CONFIRMED', 'REJECTED'];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDateInLastYear() {
  const now = new Date();
  const past = new Date();
  past.setFullYear(now.getFullYear() - 1);
  return new Date(past.getTime() + Math.random() * (now.getTime() - past.getTime()));
}

function addHours(date, hours) {
  const d = new Date(date);
  d.setHours(d.getHours() + hours);
  return d;
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to DB');

  await User.deleteMany({});
  await Asset.deleteMany({});
  await Ticket.deleteMany({});

  /* ================= USERS ================= */

  const users = [];

  for (let i = 1; i <= 30; i++) {
    let role = 'USER';
    if (i === 1) role = 'SUPERADMIN';
    else if (i <= 5) role = 'MANAGER';
    else if (i <= 10) role = 'ITTEAM';

    const user = await User.create({
      name: `User ${i}`,
      email: `user${i}@example.com`,
      password: 'password123',
      role
    });

    users.push(user);
  }

  console.log('30 Users created');

  /* ================= ASSETS ================= */

  const assets = [];

  for (let i = 1; i <= 300; i++) {
    const type = randomItem(ASSET_TYPES);
    const status = randomItem(ASSET_STATUS);

    const warrantyDate = new Date();
    warrantyDate.setDate(
      warrantyDate.getDate() + Math.floor(Math.random() * 1000) - 300
    );

    const assignedUser =
      status === 'assigned'
        ? users.filter(u => u.role === 'USER')[Math.floor(Math.random() * 20)]
        : null;

    const asset = await Asset.create({
      assetName: `${type.toUpperCase()}-${i}`,
      assetType: type,
      serialNumber: `SN-${10000 + i}`,
      warrantyDate,
      status,
      assignedTo: assignedUser?._id || null
    });

    assets.push(asset);
  }

  console.log('300 Assets created');

  /* ================= TICKETS ================= */

  const tickets = [];

  const managers = users.filter(u => u.role === 'MANAGER');
  const itTeam = users.filter(u => u.role === 'ITTEAM');

  for (let i = 1; i <= 500; i++) {

    const requestType = randomItem(REQUEST_TYPES);
    const status = randomItem(TICKET_STATUS);

    const randomUser = randomItem(users);
    const randomAsset = randomItem(assets);

    const createdAt = randomDateInLastYear();
    const approvedAt = addHours(createdAt, Math.floor(Math.random() * 48));
    const deliveredAt = addHours(approvedAt, Math.floor(Math.random() * 48));
    const confirmedAt = addHours(deliveredAt, Math.floor(Math.random() * 48));

    let ticketData = {
      userId: randomUser._id,
      assetId: randomAsset._id,
      assetType: randomAsset.assetType,
      requestType,
      status,
      createdAt
    };

    // Approval stage
    if (['APPROVED', 'DELIVERED', 'CONFIRMED'].includes(status)) {
      ticketData.approvedBy = randomItem(managers)._id;
      ticketData.approvedAt = approvedAt;
    }

    // Delivery stage
    if (['DELIVERED', 'CONFIRMED'].includes(status)) {
      ticketData.deliveredBy = randomItem(itTeam)._id;
      ticketData.deliveredAt = deliveredAt;
    }

    // Confirmation stage
    if (status === 'CONFIRMED') {
      ticketData.confirmedAt = confirmedAt;
    }

    tickets.push(ticketData);
  }

  await Ticket.insertMany(tickets);

  console.log('500 Tickets created');
  console.log('Large Seed Completed ✅');

  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});