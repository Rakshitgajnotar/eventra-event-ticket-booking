const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { Event } = require('../models/Event');

describe('End-to-End User & Admin Journey', () => {
  it('completes full User Flow and Admin Flow with strict RBAC', async () => {
    // Seed an admin and an initial event
    await User.create({
      name: 'Admin Lead',
      email: 'admin-e2e@eventra.io',
      password: 'Password123',
      role: 'admin',
    });

    const initialEvent = await Event.create({
      eventCode: 'EVT-E2E-01',
      name: 'Symphonic Horizon Live',
      description: 'Live electronic orchestra performance at Madison Square Garden.',
      category: 'Concert',
      venue: 'Madison Square Garden, New York',
      date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      time: '20:00',
      price: 150,
      totalSeats: 100,
      availableSeats: 100,
      image:
        'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
      featured: true,
    });

    // === USER FLOW ===
    // 1. Register
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Journey User',
      email: 'journey@eventra.io',
      password: 'Password123',
    });
    expect(regRes.statusCode).toBe(201);

    // 2. Log in
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'journey@eventra.io',
      password: 'Password123',
    });
    expect(userLogin.statusCode).toBe(200);
    const userToken = userLogin.body.data.token;

    // 3. Browse events
    const browseRes = await request(app).get('/api/events');
    expect(browseRes.statusCode).toBe(200);
    expect(browseRes.body.data.events.length).toBeGreaterThanOrEqual(1);

    // 4. Search and filter events
    const searchRes = await request(app).get(
      '/api/events/search?q=Symphonic&category=Concert&minPrice=100&maxPrice=200'
    );
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body.data.events).toHaveLength(1);

    // 5. Open event details
    const detailRes = await request(app).get(`/api/events/${initialEvent._id}`);
    expect(detailRes.statusCode).toBe(200);
    expect(detailRes.body.data.event.availableSeats).toBe(100);

    // 6. Book tickets
    const bookRes = await request(app)
      .post(`/api/events/${initialEvent._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });
    expect(bookRes.statusCode).toBe(201);
    const booking = bookRes.body.data.booking;

    // 7. Verify booking confirmation payload & reduced seats
    expect(booking.bookingReference).toMatch(/^EVB-/);
    expect(booking.totalPrice).toBe(450);
    expect(booking.status).toBe('confirmed');

    const afterBookDetail = await request(app).get(`/api/events/${initialEvent._id}`);
    expect(afterBookDetail.body.data.event.availableSeats).toBe(97);

    // 8. View My Bookings
    const myBookingsRes = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myBookingsRes.statusCode).toBe(200);
    expect(myBookingsRes.body.data.bookings).toHaveLength(1);

    // 9. Cancel booking
    const cancelRes = await request(app)
      .post(`/api/bookings/${booking._id}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(cancelRes.statusCode).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('cancelled');

    // 10. Verify seats are restored
    const afterCancelDetail = await request(app).get(`/api/events/${initialEvent._id}`);
    expect(afterCancelDetail.body.data.event.availableSeats).toBe(100);

    // Verify regular user cannot access admin endpoints
    const userDashAttempt = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userDashAttempt.statusCode).toBe(403);

    // === ADMIN FLOW ===
    // 1. Log in as admin
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin-e2e@eventra.io',
      password: 'Password123',
    });
    expect(adminLogin.statusCode).toBe(200);
    const adminToken = adminLogin.body.data.token;

    // 2. Open admin dashboard
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.statusCode).toBe(200);
    expect(dashRes.body.data.overview.cancelledBookings).toBe(1);
    expect(dashRes.body.data.overview.totalRevenue).toBe(0);

    // 3. Create an event
    const createRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'EVT-E2E-02',
        name: 'AI Architecture Forum',
        description: 'Deep-dive technical conference on distributed AI systems.',
        category: 'Conference',
        venue: 'Moscone Center, San Francisco',
        date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        time: '09:30',
        price: 250,
        totalSeats: 120,
        image:
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      });
    expect(createRes.statusCode).toBe(201);
    const createdEventId = createRes.body.data.event._id;

    // 4. Edit the event
    const editRes = await request(app)
      .put(`/api/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 275 });
    expect(editRes.statusCode).toBe(200);
    expect(editRes.body.data.event.price).toBe(275);

    // 5. Add seats
    const addSeatsRes = await request(app)
      .post(`/api/events/${createdEventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 30 });
    expect(addSeatsRes.statusCode).toBe(200);
    expect(addSeatsRes.body.data.event.totalSeats).toBe(150);
    expect(addSeatsRes.body.data.event.availableSeats).toBe(150);

    // 6. View analytics
    const analyticsRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(analyticsRes.statusCode).toBe(200);
    expect(analyticsRes.body.data.overview.totalEvents).toBe(2);

    // 7. View bookings
    const allBookingsRes = await request(app)
      .get('/api/admin/bookings')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allBookingsRes.statusCode).toBe(200);
    expect(allBookingsRes.body.data.bookings).toHaveLength(1);

    // 8. Delete the event
    const deleteRes = await request(app)
      .delete(`/api/events/${createdEventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.statusCode).toBe(200);
  });
});
