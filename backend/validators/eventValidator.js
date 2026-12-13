const { z } = require('zod');
const { EVENT_CATEGORIES } = require('../models/Event');

const strictInt = (label, min, max) =>
  z
    .number({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be a valid number`,
    })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} cannot exceed ${max}`);

const strictNumber = (label, min) =>
  z
    .number({
      required_error: `${label} is required`,
      invalid_type_error: `${label} must be a valid number`,
    })
    .finite(`${label} must be a valid number`)
    .min(min, `${label} cannot be negative`);

const parseEventDateTime = (dateStr, timeStr) => {
  const dateObj = new Date(dateStr);
  if (Number.isNaN(dateObj.getTime())) return null;
  if (timeStr && typeof timeStr === 'string') {
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const meridiem = match[3]?.toUpperCase();
      if (meridiem === 'PM' && hours < 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;
      dateObj.setHours(hours, minutes, 0, 0);
      return dateObj;
    }
  }
  dateObj.setHours(23, 59, 59, 999);
  return dateObj;
};

const createEventSchema = z.object({
  body: z
    .object({
      eventCode: z
        .string()
        .trim()
        .min(3, 'Event code must be at least 3 characters')
        .max(24, 'Event code cannot exceed 24 characters')
        .optional(),
      name: z
        .string({ required_error: 'Event name is required' })
        .trim()
        .min(3, 'Event name must be at least 3 characters')
        .max(140, 'Event name cannot exceed 140 characters'),
      description: z
        .string({ required_error: 'Description is required' })
        .trim()
        .min(10, 'Description must be at least 10 characters')
        .max(3000, 'Description cannot exceed 3000 characters'),
      category: z.enum(EVENT_CATEGORIES, {
        errorMap: () => ({
          message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
        }),
      }),
      venue: z
        .string({ required_error: 'Venue is required' })
        .trim()
        .min(3, 'Venue must be at least 3 characters')
        .max(200, 'Venue cannot exceed 200 characters'),
      date: z
        .string({ required_error: 'Event date is required' })
        .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid event date'),
      time: z
        .string({ required_error: 'Event time is required' })
        .trim()
        .min(2, 'Event time is required'),
      price: strictNumber('Price', 0),
      totalSeats: strictInt('Total seats', 1, 100000),
      availableSeats: strictInt('Available seats', 0, 100000).optional(),
      image: z
        .string({ required_error: 'Image URL is required' })
        .trim()
        .url('Image must be a valid URL'),
      featured: z.boolean().optional(),
    })
    .refine(
      (data) => {
        const dt = parseEventDateTime(data.date, data.time);
        return dt !== null && dt >= new Date();
      },
      {
        message: 'Event date and time must be in the future',
        path: ['date'],
      }
    ),
});

const updateEventSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID format'),
  }),
  body: z.object({
    eventCode: z
      .string()
      .trim()
      .min(3, 'Event code must be at least 3 characters')
      .max(24, 'Event code cannot exceed 24 characters')
      .optional(),
    name: z.string().trim().min(3).max(140).optional(),
    description: z.string().trim().min(10).max(3000).optional(),
    category: z.enum(EVENT_CATEGORIES).optional(),
    venue: z.string().trim().min(3).max(200).optional(),
    date: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), 'Invalid event date')
      .optional(),
    time: z.string().trim().min(2).optional(),
    price: strictNumber('Price', 0).optional(),
    totalSeats: strictInt('Total seats', 1, 100000).optional(),
    availableSeats: strictInt('Available seats', 0, 100000).optional(),
    image: z.string().trim().url('Image must be a valid URL').optional(),
    featured: z.boolean().optional(),
  }),
});

const addSeatsSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid event ID format'),
  }),
  body: z
    .object({
      seatsToAdd: strictInt('seatsToAdd', 1, 10000).optional(),
      seats: strictInt('seats', 1, 10000).optional(),
    })
    .refine((data) => data.seatsToAdd !== undefined || data.seats !== undefined, {
      message: 'Please provide a positive whole number of seats to add',
      path: ['seats'],
    }),
});

module.exports = {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
};
