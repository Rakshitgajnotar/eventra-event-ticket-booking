const crypto = require('crypto');
const Booking = require('../models/Booking');
const { Event } = require('../models/Event');
const ApiError = require('../utils/ApiError');
const { isEventPast } = require('./eventService');
const { runInTransaction } = require('../utils/transaction');

const generateBookingReference = () => {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  const timePart = Date.now().toString().slice(-4);
  return `EVB-${timePart}-${randomPart}`;
};

const createBooking = async (userId, { eventId, tickets }) => {
  const createdBookingId = await runInTransaction(async (session) => {
    const existingEvent = await Event.findById(eventId).session(session);
    if (!existingEvent) {
      throw new ApiError(404, 'Event not found.');
    }

    if (isEventPast(existingEvent)) {
      throw new ApiError(400, 'Booking is closed because this event has already started or passed.');
    }

    if (existingEvent.availableSeats === 0) {
      throw new ApiError(409, 'This event is completely sold out.');
    }

    if (existingEvent.availableSeats < tickets) {
      throw new ApiError(
        409,
        `Not enough seats available. Only ${existingEvent.availableSeats} seat${
          existingEvent.availableSeats === 1 ? '' : 's'
        } remaining.`
      );
    }

    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: { $gte: tickets },
      },
      {
        $inc: { availableSeats: -tickets },
      },
      { new: true, session }
    );

    if (!updatedEvent) {
      throw new ApiError(409, 'Not enough seats available.');
    }

    const totalPrice = Number((updatedEvent.price * tickets).toFixed(2));

    try {
      const [created] = await Booking.create(
        [
          {
            bookingReference: generateBookingReference(),
            user: userId,
            event: updatedEvent._id,
            tickets,
            totalPrice,
            status: 'confirmed',
            bookingDate: new Date(),
          },
        ],
        session ? { session } : {}
      );
      return created._id;
    } catch (error) {
      if (!session) {
        await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: tickets } });
      }
      throw error;
    }
  });

  const populatedBooking = await Booking.findById(createdBookingId)
    .populate('event', 'eventCode name category venue date time price image availableSeats totalSeats')
    .populate('user', 'name email');

  return populatedBooking;
};

const getUserBookings = async (userId) => {
  const bookings = await Booking.find({ user: userId })
    .populate('event', 'eventCode name category venue date time price image availableSeats totalSeats')
    .sort({ bookingDate: -1 })
    .lean();

  return bookings;
};

const cancelBooking = async (bookingId, requestingUser) => {
  await runInTransaction(async (session) => {
    const booking = await Booking.findById(bookingId).populate('event').session(session);
    if (!booking) {
      throw new ApiError(404, 'Booking not found.');
    }

    const isOwner = booking.user.toString() === requestingUser._id.toString();
    if (!isOwner) {
      throw new ApiError(403, 'Only the booking owner can cancel this booking.');
    }

    if (booking.status === 'cancelled') {
      throw new ApiError(409, 'This booking has already been cancelled.');
    }

    if (booking.event && isEventPast(booking.event)) {
      throw new ApiError(400, 'Cannot cancel a booking after the event has started.');
    }

    const cancelled = await Booking.findOneAndUpdate(
      {
        _id: bookingId,
        user: requestingUser._id,
        status: 'confirmed',
      },
      {
        $set: { status: 'cancelled' },
      },
      { new: true, session }
    );

    if (!cancelled) {
      throw new ApiError(409, 'This booking has already been cancelled.');
    }

    if (booking.event) {
      await Event.findByIdAndUpdate(
        booking.event._id,
        { $inc: { availableSeats: booking.tickets } },
        { session }
      );
    }
  });

  const updatedBooking = await Booking.findById(bookingId)
    .populate('event', 'eventCode name category venue date time price image availableSeats totalSeats')
    .populate('user', 'name email');

  return updatedBooking;
};

module.exports = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
