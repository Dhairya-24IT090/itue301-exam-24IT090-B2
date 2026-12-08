// Seeds the three demo hubs used by the app. Safe to run many times: hubs are upserted by name.
// Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

const HUBS = [
  { name: 'Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
];

async function seedHubs() {
  await connectDB();

  for (const hub of HUBS) {
    // upsert: update the hub when the name exists, insert it when it does not.
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
    console.log(`Seeded hub: ${hub.name} (${hub.city}, ${hub.pincode})`);
  }

  console.log(`Seed finished: ${HUBS.length} hubs are in the database`);
  await mongoose.disconnect();
}

seedHubs().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
