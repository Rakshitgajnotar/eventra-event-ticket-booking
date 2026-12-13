const eventService = require('../../services/eventService');
const { Event } = require('../../models/Event');

describe('eventService unit tests', () => {
  it('creates an event with initial availableSeats equal to totalSeats', async () => {
    const event = await eventService.createEvent({
      eventCode: 'evt-unit-1',
      name: 'Unit Test Concert',
      description: 'An orchestral concert created during unit testing.',
      category: 'Concert',
      venue: 'Royal Hall',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      time: '20:00',
      price: 120,
      totalSeats: 150,
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    });

    expect(event.eventCode).toBe('EVT-UNIT-1');
    expect(event.availableSeats).toBe(150);
  });

  it('prevents reducing totalSeats below already booked seats', async () => {
    const event = await Event.create({
      eventCode: 'EVT-UNIT-2',
      name: 'Seat Guard Event',
      description: 'Testing seat floor invariant on update.',
      category: 'Conference',
      venue: 'Tech Center',
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      time: '10:00',
      price: 200,
      totalSeats: 100,
      availableSeats: 60, // 40 booked
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    });

    await expect(
      eventService.updateEvent(event._id, { totalSeats: 30 })
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
