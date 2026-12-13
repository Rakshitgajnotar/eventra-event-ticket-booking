const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { Event } = require('../models/Event');
const Booking = require('../models/Booking');
const generateToken = require('../utils/generateToken');

describe('Admin Analytics API', () => {
  it('returns accurate aggregated dashboard metrics excluding cancelled bookings from revenue and active count', async () => {
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@eventra.io',
      password: 'Password123',
      role: 'admin',
    });
    const buyer = await User.create({
      name: 'Buyer',
      email: 'buyer@eventra.io',
      password: 'Password123',
    });
    const adminToken = generateToken(admin._id, admin.role);

    const event = await Event.create({
      eventCode: 'EVT-DASH-1',
      name: 'Championship Cup',
      description: 'Major arena finals sporting event.',
      category: 'Sports',
      venue: 'Chase Center',
      date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      time: '19:30',
      price: 150,
      totalSeats: 100,
      availableSeats: 97,
      image: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=1200&q=80',
    });

    await Booking.create([
      {
        bookingReference: 'EVB-TEST-001',
        user: buyer._id,
        event: event._id,
        tickets: 3,
        totalPrice: 450,
        status: 'confirmed',
      },
      {
        bookingReference: 'EVB-TEST-002',
        user: buyer._id,
        event: event._id,
        tickets: 2,
        totalPrice: 300,
        status: 'cancelled',
      },
    ]);

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.overview.totalEvents).toBe(1);
    expect(res.body.data.overview.totalBookings).toBe(1);
    expect(res.body.data.overview.confirmedBookings).toBe(1);
    expect(res.body.data.overview.cancelledBookings).toBe(1);
    expect(res.body.data.overview.totalRevenue).toBe(450);
    expect(res.body.data.overview.availableTickets).toBe(97);
    expect(res.body.data.eventOccupancy).toHaveLength(1);
    expect(res.body.data.eventOccupancy[0].occupancyRate).toBe(3);
    expect(res.body.data.recentBookings).toHaveLength(2);
  });
});
