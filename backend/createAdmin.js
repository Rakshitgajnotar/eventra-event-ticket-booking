const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const createInitialAdmin = async () => {
  const name = process.env.SEED_ADMIN_NAME || 'Elena Vance';
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@eventra.io').toLowerCase().trim();
  const password = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

  try {
    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`Promoted existing user ${email} to admin.`);
      } else {
        console.log(`Admin account ${email} already exists.`);
      }
    } else {
      await User.create({ name, email, password, role: 'admin' });
      console.log(`Created initial admin account: ${email}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Failed to create admin user:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

createInitialAdmin();
