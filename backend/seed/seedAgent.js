require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');

async function seedAgent() {
  const email = (process.argv[2] || process.env.AGENT_EMAIL || '').trim().toLowerCase();
  const plainPassword = process.argv[3] || process.env.AGENT_PASSWORD;
  const name = process.argv[4] || 'SwiftParcel Dispatch Agent';
  const phone = process.argv[5] || '9876543210';

  if (!email || !plainPassword) {
    console.error(
      'Usage: node seed/seedAgent.js <email> <password> [name] [phone]\n' +
        'Or set AGENT_EMAIL and AGENT_PASSWORD in backend/.env'
    );
    process.exit(1);
  }

  try {
    await connectDB();

    const passwordHash = await bcrypt.hash(plainPassword, 10);

    const agent = await Customer.findOneAndUpdate(
      { email },
      {
        $set: {
          name,
          email,
          password: passwordHash,
          phone,
          role: 'agent',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log(`Agent account ready: ${agent.email} (role: ${agent.role}, id: ${agent._id})`);
  } catch (error) {
    console.error('Failed to seed agent:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedAgent();
