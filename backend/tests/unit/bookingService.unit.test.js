const bookingService = require('../../services/bookingService');
const User = require('../../models/User');
const { Event } = require('../../models/Event');

describe('bookingService unit tests', () => {
  it('captures ticket price snapshot at booking time and prevents non-owner cancellation', async () => {
    const [owner, otherUser] = await User.create([
      { name: 'Owner', email: 'owner@eventra.io', password: 'Password123' },
      { name: 'Other', email: 'other@eventra.io', password: 'Password123' },
    ]);

    const event = await Event.create({
      eventCode: 'EVT-UNIT-BOOK',
      name: 'Price Snapshot Concert',
      description: 'Testing booking price snapshot invariant.',
      category: 'Concert',
      venue: 'Symphony Hall',
      date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      time: '19:30',
      price: 100,
      totalSeats: 50,
      availableSeats: 50,
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    });

    const booking = await bookingService.createBooking(owner._id, {
      eventId: event._id.toString(),
      tickets: 2,
    });
    expect(booking.totalPrice).toBe(200);

    // Price change after booking should not alter existing booking record
    await Event.findByIdAndUpdate(event._id, { price: 180 });
    const [stored] = await bookingService.getUserBookings(owner._id);
    expect(stored.totalPrice).toBe(200);

    await expect(
      bookingService.cancelBooking(booking._id.toString(), otherUser)
    ).rejects.toMatchObject({ statusCode: 403 });
  });
});
