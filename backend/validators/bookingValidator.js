const { z } = require('zod');

const ticketsField = z
  .number({
    required_error: 'Ticket quantity is required',
    invalid_type_error: 'Ticket quantity must be a whole number',
  })
  .finite('Ticket quantity must be a valid number')
  .int('Ticket quantity must be a whole number')
  .min(1, 'Must book at least 1 ticket')
  .max(20, 'Maximum 20 tickets allowed per booking');

const createBookingSchema = z.object({
  body: z.object({
    eventId: z
      .string({ required_error: 'Event ID is required' })
      .regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID format'),
    tickets: ticketsField,
  }),
});

const bookEventSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID format'),
  }),
  body: z.object({
    tickets: ticketsField,
  }),
});

const bookingIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid booking ID format'),
  }),
});

module.exports = {
  createBookingSchema,
  bookEventSchema,
  bookingIdParamSchema,
};
