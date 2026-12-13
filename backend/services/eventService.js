const { Event } = require('../models/Event');
const Booking = require('../models/Booking');
const ApiError = require('../utils/ApiError');

const getEventDateTime = (eventDate, eventTime) => {
  const dateObj = new Date(eventDate);
  if (Number.isNaN(dateObj.getTime())) return dateObj;

  if (eventTime && typeof eventTime === 'string') {
    const match = eventTime.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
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

const isEventPast = (event) => {
  const eventDateTime = getEventDateTime(event.date, event.time);
  return eventDateTime < new Date();
};

const escapeRegex = (value) => value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildEventFilter = (query) => {
  const filter = {};
  const {
    search,
    q,
    name,
    venue,
    category,
    minPrice,
    maxPrice,
    startDate,
    endDate,
    featured,
    upcoming,
  } = query;

  const searchTerm = search || q;
  if (searchTerm && searchTerm.trim()) {
    const regex = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [
      { name: regex },
      { venue: regex },
      { category: regex },
      { eventCode: regex },
    ];
  }

  if (name && name.trim()) {
    filter.name = new RegExp(escapeRegex(name), 'i');
  }

  if (venue && venue.trim()) {
    filter.venue = new RegExp(escapeRegex(venue), 'i');
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (minPrice !== undefined && minPrice !== '') {
    filter.price = { ...filter.price, $gte: Number(minPrice) };
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    filter.price = { ...filter.price, $lte: Number(maxPrice) };
  }

  const dateFilter = {};
  if (startDate) {
    const parsedStart = new Date(startDate);
    if (!Number.isNaN(parsedStart.getTime())) {
      parsedStart.setHours(0, 0, 0, 0);
      dateFilter.$gte = parsedStart;
    }
  }

  if (endDate) {
    const parsedEnd = new Date(endDate);
    if (!Number.isNaN(parsedEnd.getTime())) {
      parsedEnd.setHours(23, 59, 59, 999);
      dateFilter.$lte = parsedEnd;
    }
  }

  if (upcoming === 'true') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (!dateFilter.$gte || dateFilter.$gte < startOfToday) {
      dateFilter.$gte = startOfToday;
    }
  }

  if (Object.keys(dateFilter).length > 0) {
    filter.date = dateFilter;
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  return filter;
};

const listEvents = async (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 9));
  const skip = (page - 1) * limit;
  const sortKey = query.sort || 'date_asc';
  const filter = buildEventFilter(query);

  if (sortKey === 'popular') {
    const [result] = await Event.aggregate([
      { $match: filter },
      {
        $addFields: {
          soldSeats: { $subtract: ['$totalSeats', '$availableSeats'] },
        },
      },
      { $sort: { soldSeats: -1, featured: -1, date: 1 } },
      {
        $facet: {
          events: [{ $skip: skip }, { $limit: limit }],
          totalCount: [{ $count: 'count' }],
        },
      },
    ]);

    const events = result?.events || [];
    const total = result?.totalCount?.[0]?.count || 0;

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  const sortMap = {
    date_asc: { date: 1, createdAt: -1 },
    date_desc: { date: -1, createdAt: -1 },
    price_asc: { price: 1, date: 1 },
    price_desc: { price: -1, date: 1 },
    newest: { createdAt: -1 },
  };

  const sortOption = sortMap[sortKey] || sortMap.date_asc;

  const [events, total] = await Promise.all([
    Event.find(filter).sort(sortOption).skip(skip).limit(limit).lean(),
    Event.countDocuments(filter),
  ]);

  return {
    events,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const getEventById = async (eventId) => {
  const event = await Event.findById(eventId).lean();
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const relatedEvents = await Event.find({
    _id: { $ne: event._id },
    category: event.category,
    date: { $gte: startOfToday },
  })
    .sort({ date: 1 })
    .limit(3)
    .lean();

  return {
    event,
    relatedEvents,
  };
};

const createEvent = async (payload) => {
  const eventCode =
    payload.eventCode?.toUpperCase() ||
    `EVT-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

  const totalSeats = Number(payload.totalSeats);
  const availableSeats =
    payload.availableSeats !== undefined ? Number(payload.availableSeats) : totalSeats;

  if (availableSeats > totalSeats) {
    throw new ApiError(400, 'Available seats cannot exceed total seats.');
  }

  const event = await Event.create({
    eventCode,
    name: payload.name,
    description: payload.description,
    category: payload.category,
    venue: payload.venue,
    date: new Date(payload.date),
    time: payload.time,
    price: Number(payload.price),
    totalSeats,
    availableSeats,
    image: payload.image,
    featured: Boolean(payload.featured),
  });

  return event;
};

const updateEvent = async (eventId, payload) => {
  const existing = await Event.findById(eventId);
  if (!existing) {
    throw new ApiError(404, 'Event not found.');
  }

  const soldSeats = existing.totalSeats - existing.availableSeats;
  const nextTotalSeats =
    payload.totalSeats !== undefined ? Number(payload.totalSeats) : existing.totalSeats;

  if (nextTotalSeats < soldSeats) {
    throw new ApiError(
      400,
      `Cannot reduce total seats below ${soldSeats} already booked tickets.`
    );
  }

  let nextAvailableSeats = existing.availableSeats;
  if (payload.availableSeats !== undefined) {
    nextAvailableSeats = Number(payload.availableSeats);
  } else if (payload.totalSeats !== undefined) {
    nextAvailableSeats = nextTotalSeats - soldSeats;
  }

  if (nextAvailableSeats > nextTotalSeats) {
    throw new ApiError(400, 'Available seats cannot exceed total seats.');
  }

  if (payload.eventCode !== undefined) existing.eventCode = payload.eventCode.toUpperCase();
  if (payload.name !== undefined) existing.name = payload.name;
  if (payload.description !== undefined) existing.description = payload.description;
  if (payload.category !== undefined) existing.category = payload.category;
  if (payload.venue !== undefined) existing.venue = payload.venue;
  if (payload.date !== undefined) existing.date = new Date(payload.date);
  if (payload.time !== undefined) existing.time = payload.time;
  if (payload.price !== undefined) existing.price = Number(payload.price);
  if (payload.image !== undefined) existing.image = payload.image;
  if (payload.featured !== undefined) existing.featured = Boolean(payload.featured);
  existing.totalSeats = nextTotalSeats;
  existing.availableSeats = nextAvailableSeats;

  await existing.save();
  return existing;
};

const deleteEvent = async (eventId) => {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  await Booking.updateMany(
    { event: event._id, status: 'confirmed' },
    { $set: { status: 'cancelled' } }
  );

  await event.deleteOne();
  return { id: eventId, name: event.name };
};

const addEventSeats = async (eventId, seatsToAdd) => {
  const increment = Number(seatsToAdd);
  if (!Number.isInteger(increment) || increment < 1) {
    throw new ApiError(400, 'Seats to add must be a positive whole number.');
  }

  const updated = await Event.findByIdAndUpdate(
    eventId,
    {
      $inc: {
        totalSeats: increment,
        availableSeats: increment,
      },
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Event not found.');
  }

  return updated;
};

module.exports = {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  addEventSeats,
  isEventPast,
  getEventDateTime,
};
