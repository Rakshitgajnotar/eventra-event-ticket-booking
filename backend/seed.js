const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const { Event } = require('./models/Event');
const Booking = require('./models/Booking');
const { seedEvents } = require('./utils/seedData');

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      Booking.deleteMany({}),
      Event.deleteMany({}),
      User.deleteMany({}),
    ]);

    const adminName = process.env.SEED_ADMIN_NAME || 'Elena Vance';
    const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@eventra.io').toLowerCase().trim();
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';

    const [adminUser, demoUser, secondUser] = await User.create([
      {
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      },
      {
        name: 'Alex Mercer',
        email: 'alex@eventra.io',
        password: 'User@123',
        role: 'user',
      },
      {
        name: 'Maya Lin',
        email: 'maya@eventra.io',
        password: 'User@123',
        role: 'user',
      },
    ]);

    const createdEvents = await Event.insertMany(seedEvents);

    const now = new Date();
    const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const sampleBookings = [
      {
        bookingReference: 'EVB-8401-A1B2',
        user: demoUser._id,
        event: createdEvents[0]._id,
        tickets: 2,
        totalPrice: createdEvents[0].price * 2,
        bookingDate: daysAgo(6),
        status: 'confirmed',
      },
      {
        bookingReference: 'EVB-8402-C3D4',
        user: demoUser._id,
        event: createdEvents[1]._id,
        tickets: 1,
        totalPrice: createdEvents[1].price,
        bookingDate: daysAgo(4),
        status: 'confirmed',
      },
      {
        bookingReference: 'EVB-8403-E5F6',
        user: secondUser._id,
        event: createdEvents[2]._id,
        tickets: 3,
        totalPrice: createdEvents[2].price * 3,
        bookingDate: daysAgo(3),
        status: 'confirmed',
      },
      {
        bookingReference: 'EVB-8404-G7H8',
        user: secondUser._id,
        event: createdEvents[3]._id,
        tickets: 2,
        totalPrice: createdEvents[3].price * 2,
        bookingDate: daysAgo(2),
        status: 'confirmed',
      },
      {
        bookingReference: 'EVB-8405-J9K0',
        user: demoUser._id,
        event: createdEvents[4]._id,
        tickets: 4,
        totalPrice: createdEvents[4].price * 4,
        bookingDate: daysAgo(1),
        status: 'confirmed',
      },
      {
        bookingReference: 'EVB-8406-L1M2',
        user: demoUser._id,
        event: createdEvents[9]._id,
        tickets: 2,
        totalPrice: createdEvents[9].price * 2,
        bookingDate: daysAgo(5),
        status: 'cancelled',
      },
      {
        bookingReference: 'EVB-8407-N3P4',
        user: secondUser._id,
        event: createdEvents[8]._id,
        tickets: 2,
        totalPrice: createdEvents[8].price * 2,
        bookingDate: daysAgo(0),
        status: 'confirmed',
      },
    ];

    await Booking.insertMany(sampleBookings);

    console.log('Seeded users, 14 events, and 7 sample bookings successfully.');
    console.log('Admin login: admin@eventra.io / Admin@123');
    console.log('User login:  alex@eventra.io / User@123');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
