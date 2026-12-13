const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { Event } = require('../models/Event');
const generateToken = require('../utils/generateToken');

const futureDate = (daysFromNow) =>
  new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();

const createEventPayload = (overrides = {}) => ({
  eventCode: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
  name: 'Neon Echoes Live Tour',
  description: 'A live synth-pop and orchestral stadium performance.',
  category: 'Concert',
  venue: 'O2 Arena, London',
  date: futureDate(14),
  time: '20:00',
  price: 125,
  totalSeats: 200,
  availableSeats: 200,
  image:
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  ...overrides,
});

describe('Events API Integration', () => {
  let adminToken;
  let userToken;

  beforeEach(async () => {
    const [admin, user] = await User.create([
      { name: 'Admin User', email: 'admin@eventra.io', password: 'Password123', role: 'admin' },
      { name: 'Regular User', email: 'user@eventra.io', password: 'Password123', role: 'user' },
    ]);
    adminToken = generateToken(admin._id, admin.role);
    userToken = generateToken(user._id, user.role);
  });

  it('allows admin to create an event and rejects duplicate event codes with 409', async () => {
    const payload = createEventPayload({ eventCode: 'EVT-UNIQ-1' });
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.data.event.eventCode).toBe('EVT-UNIQ-1');

    const dupRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);

    expect(dupRes.statusCode).toBe(409);
    expect(dupRes.body.success).toBe(false);
    expect(dupRes.body.message.toLowerCase()).toContain('eventcode');
  });

  it('prevents regular users from creating, updating, deleting, or adding seats to events', async () => {
    const event = await Event.create(createEventPayload({ eventCode: 'EVT-GUARD-1' }));

    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(createEventPayload({ eventCode: 'EVT-GUARD-2' }));
    expect(createRes.statusCode).toBe(403);

    const updateRes = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ price: 99 });
    expect(updateRes.statusCode).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(deleteRes.statusCode).toBe(403);

    const seatsRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 25 });
    expect(seatsRes.statusCode).toBe(403);
  });

  it('rejects invalid event dates, negative prices, and negative seat counts', async () => {
    const pastDateRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(createEventPayload({ eventCode: 'EVT-INV-1', date: '2020-01-01' }));
    expect(pastDateRes.statusCode).toBe(400);

    const negPriceRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(createEventPayload({ eventCode: 'EVT-INV-2', price: -50 }));
    expect(negPriceRes.statusCode).toBe(400);

    const negSeatsRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(createEventPayload({ eventCode: 'EVT-INV-3', totalSeats: -10 }));
    expect(negSeatsRes.statusCode).toBe(400);
  });

  it('lists events and supports /api/events/search by name, venue, category, date, and price', async () => {
    await Event.create([
      createEventPayload({
        eventCode: 'EVT-S1',
        name: 'Midnight Symphony',
        venue: 'Madison Square Garden, New York',
        category: 'Concert',
        date: futureDate(5),
        price: 100,
      }),
      createEventPayload({
        eventCode: 'EVT-S2',
        name: 'FutureStack Summit',
        venue: 'Moscone Center, San Francisco',
        category: 'Conference',
        date: futureDate(20),
        price: 300,
      }),
      createEventPayload({
        eventCode: 'EVT-S3',
        name: 'Championship Finals',
        venue: 'Chase Center, San Francisco',
        category: 'Sports',
        date: futureDate(40),
        price: 180,
      }),
    ]);

    const listRes = await request(app).get('/api/events');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.events).toHaveLength(3);

    const nameSearch = await request(app).get('/api/events/search?q=Symphony');
    expect(nameSearch.statusCode).toBe(200);
    expect(nameSearch.body.data.events).toHaveLength(1);
    expect(nameSearch.body.data.events[0].eventCode).toBe('EVT-S1');

    const venueSearch = await request(app).get('/api/events/search?q=Moscone');
    expect(venueSearch.statusCode).toBe(200);
    expect(venueSearch.body.data.events).toHaveLength(1);
    expect(venueSearch.body.data.events[0].eventCode).toBe('EVT-S2');

    const categoryFilter = await request(app).get('/api/events/search?category=Sports');
    expect(categoryFilter.statusCode).toBe(200);
    expect(categoryFilter.body.data.events).toHaveLength(1);
    expect(categoryFilter.body.data.events[0].eventCode).toBe('EVT-S3');

    const priceFilter = await request(app).get(
      '/api/events/search?minPrice=150&maxPrice=250'
    );
    expect(priceFilter.statusCode).toBe(200);
    expect(priceFilter.body.data.events).toHaveLength(1);
    expect(priceFilter.body.data.events[0].eventCode).toBe('EVT-S3');

    const startDate = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const endDate = new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const dateFilter = await request(app).get(
      `/api/events/search?startDate=${startDate}&endDate=${endDate}`
    );
    expect(dateFilter.statusCode).toBe(200);
    expect(dateFilter.body.data.events).toHaveLength(1);
    expect(dateFilter.body.data.events[0].eventCode).toBe('EVT-S2');
  });

  it('allows admin to update, add seats via POST /add-seats, and delete an event', async () => {
    const event = await Event.create(
      createEventPayload({ eventCode: 'EVT-ADMIN-OP', totalSeats: 100, availableSeats: 80 })
    );

    const updateRes = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 175 });
    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.data.event.price).toBe(175);

    const addSeatsRes = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 40 });
    expect(addSeatsRes.statusCode).toBe(200);
    expect(addSeatsRes.body.data.event.totalSeats).toBe(140);
    expect(addSeatsRes.body.data.event.availableSeats).toBe(120);

    const deleteRes = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.statusCode).toBe(200);
  });
});
