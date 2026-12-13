const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { Event } = require('../models/Event');
const Booking = require('../models/Booking');
const generateToken = require('../utils/generateToken');

const makeEvent = (overrides = {}) => ({
  eventCode: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
  name: 'Future Summit',
  description: 'Global technology and product engineering conference.',
  category: 'Conference',
  venue: 'Moscone Center, SF',
  date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
  time: '09:00',
  price: 200,
  totalSeats: 10,
  availableSeats: 10,
  image:
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
  ...overrides,
});

describe('Bookings API Integration', () => {
  let userA;
  let userB;
  let tokenA;
  let tokenB;

  beforeEach(async () => {
    [userA, userB] = await User.create([
      { name: 'User A', email: 'usera@eventra.io', password: 'Password123' },
      { name: 'User B', email: 'userb@eventra.io', password: 'Password123' },
    ]);
    tokenA = generateToken(userA._id, userA.role);
    tokenB = generateToken(userB._id, userB.role);
  });

  it('books single and multiple tickets, decreases seats, and stores exact total price', async () => {
    const event = await Event.create(makeEvent({ price: 150, totalSeats: 10, availableSeats: 10 }));

    const singleRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 1 });
    expect(singleRes.statusCode).toBe(201);
    expect(singleRes.body.data.booking.tickets).toBe(1);
    expect(singleRes.body.data.booking.totalPrice).toBe(150);

    const multiRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 3 });
    expect(multiRes.statusCode).toBe(201);
    expect(multiRes.body.data.booking.tickets).toBe(3);
    expect(multiRes.body.data.booking.totalPrice).toBe(450);

    const updatedEvent = await Event.findById(event._id);
    expect(updatedEvent.availableSeats).toBe(6);
  });

  it('rejects zero, negative, and decimal ticket quantities with 400', async () => {
    const event = await Event.create(makeEvent());

    for (const badQty of [0, -2, 1.5]) {
      const res = await request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ tickets: badQty });
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    }
  });

  it('rejects booking more tickets than available with 409', async () => {
    const event = await Event.create(makeEvent({ totalSeats: 5, availableSeats: 3 }));

    const res = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 4 });

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('rejects booking past events with 400', async () => {
    const pastEvent = await Event.create(
      makeEvent({
        eventCode: 'EVT-PAST',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      })
    );

    const res = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 1 });

    expect(res.statusCode).toBe(400);
  });

  it('returns only the authenticated user bookings on GET /api/bookings/me', async () => {
    const event = await Event.create(makeEvent({ totalSeats: 20, availableSeats: 20 }));

    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ tickets: 1 });

    const myRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(myRes.statusCode).toBe(200);
    expect(myRes.body.data.bookings).toHaveLength(1);
    expect(myRes.body.data.bookings[0].tickets).toBe(2);
  });

  it('enforces ownership on cancellation, restores seats, and rejects double cancellation', async () => {
    const event = await Event.create(makeEvent({ totalSeats: 10, availableSeats: 10 }));

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.data.booking._id;

    // Another user cannot cancel
    const forbiddenRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenRes.statusCode).toBe(403);

    // Owner cancels successfully
    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('cancelled');

    const restoredEvent = await Event.findById(event._id);
    expect(restoredEvent.availableSeats).toBe(10);

    // Double cancellation rejected
    const doubleCancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(doubleCancelRes.statusCode).toBe(409);
  });

  it('rejects cancellation after the event has started', async () => {
    const startedEvent = await Event.create(
      makeEvent({
        eventCode: 'EVT-STARTED',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      })
    );

    const booking = await Booking.create({
      bookingReference: 'EVB-STARTED-1',
      user: userA._id,
      event: startedEvent._id,
      tickets: 2,
      totalPrice: 400,
      status: 'confirmed',
    });

    const res = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(400);
  });

  it('prevents overselling under concurrent booking requests (5 seats, 4 vs 3 tickets)', async () => {
    const event = await Event.create(makeEvent({ totalSeats: 5, availableSeats: 5 }));

    const [resA, resB] = await Promise.all([
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ tickets: 4 }),
      request(app)
        .post(`/api/events/${event._id}/book`)
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ tickets: 3 }),
    ]);

    const statuses = [resA.statusCode, resB.statusCode].sort();
    expect(statuses).toEqual([201, 409]);

    const refreshedEvent = await Event.findById(event._id);
    const confirmedBookings = await Booking.find({ event: event._id, status: 'confirmed' });
    const totalBooked = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);

    expect(confirmedBookings).toHaveLength(1);
    expect(totalBooked).toBeLessThanOrEqual(5);
    expect(refreshedEvent.availableSeats).toBe(5 - totalBooked);
  });

  it('prevents double seat restoration under concurrent cancellation requests', async () => {
    const event = await Event.create(makeEvent({ totalSeats: 10, availableSeats: 10 }));

    const bookRes = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.data.booking._id;

    const [cancel1, cancel2] = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${tokenA}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${tokenA}`),
    ]);

    const statuses = [cancel1.statusCode, cancel2.statusCode].sort();
    expect(statuses).toEqual([200, 409]);

    const refreshedEvent = await Event.findById(event._id);
    expect(refreshedEvent.availableSeats).toBe(10);
  });
});
