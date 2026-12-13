const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const validate = require('../middleware/validateMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
} = require('../validators/eventValidator');
const { bookEventSchema } = require('../validators/bookingValidator');

const router = express.Router();

router.get('/', eventController.getEvents);
router.get('/search', eventController.searchEvents);
router.get('/:id', eventController.getEvent);

router.post(
  '/',
  protect,
  authorize('admin'),
  validate(createEventSchema),
  eventController.createEvent
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate(updateEventSchema),
  eventController.updateEvent
);

router.delete('/:id', protect, authorize('admin'), eventController.deleteEvent);

router.post(
  '/:id/add-seats',
  protect,
  authorize('admin'),
  validate(addSeatsSchema),
  eventController.addSeats
);

router.patch(
  '/:id/seats',
  protect,
  authorize('admin'),
  validate(addSeatsSchema),
  eventController.addSeats
);

router.post(
  '/:id/book',
  protect,
  validate(bookEventSchema),
  bookingController.createBooking
);

module.exports = router;
