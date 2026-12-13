const mongoose = require('mongoose');

const EVENT_CATEGORIES = ['Concert', 'Conference', 'Sports', 'Theatre', 'Festival', 'Workshop'];

const eventSchema = new mongoose.Schema(
  {
    eventCode: {
      type: String,
      required: [true, 'Event code is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      minlength: [3, 'Event name must be at least 3 characters'],
      maxlength: [140, 'Event name cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: 'Category must be one of Concert, Conference, Sports, Theatre, Festival, Workshop',
      },
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      minlength: [3, 'Venue must be at least 3 characters'],
      maxlength: [200, 'Venue cannot exceed 200 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Price cannot be negative'],
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [1, 'Total seats must be at least 1'],
      validate: {
        validator: Number.isInteger,
        message: 'Total seats must be a whole number',
      },
    },
    availableSeats: {
      type: Number,
      required: [true, 'Available seats is required'],
      min: [0, 'Available seats cannot be negative'],
      validate: [
        {
          validator: Number.isInteger,
          message: 'Available seats must be a whole number',
        },
        {
          validator: function checkSeatsBound(value) {
            return value <= this.totalSeats;
          },
          message: 'Available seats cannot exceed total seats',
        },
      ],
    },
    image: {
      type: String,
      required: [true, 'Cover image URL is required'],
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ category: 1, date: 1 });
eventSchema.index({ date: 1, price: 1 });
eventSchema.index({ name: 'text', venue: 'text', description: 'text' });

module.exports = {
  Event: mongoose.model('Event', eventSchema),
  EVENT_CATEGORIES,
};
