const express = require('express');
const bookingController = require('../controllers/bookingController');
const validate = require('../middleware/validateMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
  createBookingSchema,
  bookingIdParamSchema,
} = require('../validators/bookingValidator');

const router = express.Router();

router.use(protect);

router.post('/', validate(createBookingSchema), bookingController.createBooking);
router.get('/me', bookingController.getMyBookings);
router.get('/my', bookingController.getMyBookings);
router.post('/:id/cancel', validate(bookingIdParamSchema), bookingController.cancelBooking);
router.patch('/:id/cancel', validate(bookingIdParamSchema), bookingController.cancelBooking);

module.exports = router;
