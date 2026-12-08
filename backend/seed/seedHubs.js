require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const sampleHubs = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: true,
  },
  {
    name: 'Vadodara Maintenance Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();

    for (const hub of sampleHubs) {
      await Hub.findOneAndUpdate(
        { name: hub.name },
        { $set: hub },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const allHubs = await Hub.find().sort({ createdAt: 1 });
    console.log(`Seeded ${allHubs.length} hubs successfully:`);
    allHubs.forEach((h) => {
      console.log(`- ${h.name} (${h.city}, ${h.pincode}) | Operational: ${h.isOperational} | ID: ${h._id}`);
    });
  } catch (error) {
    console.error('Failed to seed hubs:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedHubs();
