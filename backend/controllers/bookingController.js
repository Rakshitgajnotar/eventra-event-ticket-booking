const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/bookingService');

const createBooking = asyncHandler(async (req, res) => {
  const eventId = req.params.id || req.body.eventId;
  const booking = await bookingService.createBooking(req.user._id, {
    eventId,
    tickets: req.body.tickets,
  });
  res.status(201).json({
    success: true,
    message: 'Booking confirmed',
    data: { booking },
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getUserBookings(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Bookings retrieved successfully.',
    data: { bookings },
  });
});

const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: 'Booking cancelled and seats restored.',
    data: { booking },
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
