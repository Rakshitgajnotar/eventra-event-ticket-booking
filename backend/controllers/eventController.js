const asyncHandler = require('../utils/asyncHandler');
const eventService = require('../services/eventService');

const getEvents = asyncHandler(async (req, res) => {
  const data = await eventService.listEvents(req.query);
  res.status(200).json({
    success: true,
    message: 'Events retrieved successfully.',
    data,
  });
});

const searchEvents = asyncHandler(async (req, res) => {
  const data = await eventService.listEvents(req.query);
  res.status(200).json({
    success: true,
    message: 'Events search completed.',
    data,
  });
});

const getEvent = asyncHandler(async (req, res) => {
  const data = await eventService.getEventById(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Event retrieved successfully.',
    data,
  });
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    data: { event },
  });
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Event updated successfully.',
    data: { event },
  });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const result = await eventService.deleteEvent(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Event deleted successfully.',
    data: result,
  });
});

const addSeats = asyncHandler(async (req, res) => {
  const seatsToAdd = req.body.seats ?? req.body.seatsToAdd;
  const event = await eventService.addEventSeats(req.params.id, seatsToAdd);
  res.status(200).json({
    success: true,
    message: `${seatsToAdd} seats added successfully.`,
    data: { event },
  });
});

module.exports = {
  getEvents,
  searchEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
};
