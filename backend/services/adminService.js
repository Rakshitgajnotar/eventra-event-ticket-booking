const { Event } = require('../models/Event');
const Booking = require('../models/Booking');

const getDashboardAnalytics = async () => {
  const [
    eventStatsAgg,
    bookingStatsAgg,
    trendsAgg,
    revenueByCategoryAgg,
    eventOccupancyAgg,
    recentBookings,
  ] = await Promise.all([
    Event.aggregate([
      {
        $group: {
          _id: null,
          totalEvents: { $sum: 1 },
          availableTickets: { $sum: '$availableSeats' },
          totalSeats: { $sum: '$totalSeats' },
        },
      },
    ]),
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          tickets: { $sum: '$tickets' },
          revenue: { $sum: '$totalPrice' },
        },
      },
    ]),
    Booking.aggregate([
      {
        $match: { status: 'confirmed' },
      },
      {
        $group: {
          _id: {
            year: { $year: '$bookingDate' },
            month: { $month: '$bookingDate' },
            day: { $dayOfMonth: '$bookingDate' },
          },
          bookings: { $sum: 1 },
          tickets: { $sum: '$tickets' },
          revenue: { $sum: '$totalPrice' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      { $limit: 14 },
    ]),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $lookup: {
          from: 'events',
          localField: 'event',
          foreignField: '_id',
          as: 'eventDoc',
        },
      },
      { $unwind: '$eventDoc' },
      {
        $group: {
          _id: '$eventDoc.category',
          revenue: { $sum: '$totalPrice' },
          bookings: { $sum: 1 },
          tickets: { $sum: '$tickets' },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
    Event.aggregate([
      {
        $addFields: {
          soldSeats: { $subtract: ['$totalSeats', '$availableSeats'] },
          occupancyRate: {
            $cond: [
              { $gt: ['$totalSeats', 0] },
              {
                $round: [
                  {
                    $multiply: [
                      { $divide: [{ $subtract: ['$totalSeats', '$availableSeats'] }, '$totalSeats'] },
                      100,
                    ],
                  },
                  0,
                ],
              },
              0,
            ],
          },
        },
      },
      { $sort: { occupancyRate: -1, soldSeats: -1 } },
      { $limit: 6 },
      {
        $project: {
          eventCode: 1,
          name: 1,
          category: 1,
          totalSeats: 1,
          availableSeats: 1,
          soldSeats: 1,
          occupancyRate: 1,
        },
      },
    ]),
    Booking.find()
      .populate('user', 'name email')
      .populate('event', 'eventCode name category venue date price')
      .sort({ bookingDate: -1 })
      .limit(8)
      .lean(),
  ]);

  const eventStats = eventStatsAgg[0] || {
    totalEvents: 0,
    availableTickets: 0,
    totalSeats: 0,
  };

  const confirmedGroup = bookingStatsAgg.find((b) => b._id === 'confirmed') || {
    count: 0,
    tickets: 0,
    revenue: 0,
  };
  const cancelledGroup = bookingStatsAgg.find((b) => b._id === 'cancelled') || {
    count: 0,
    tickets: 0,
    revenue: 0,
  };

  const bookingTrends = trendsAgg.map((item) => {
    const dt = new Date(item._id.year, item._id.month - 1, item._id.day);
    return {
      date: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      bookings: item.bookings,
      tickets: item.tickets,
      revenue: Number(item.revenue.toFixed(2)),
    };
  });

  const revenueByCategory = revenueByCategoryAgg.map((item) => ({
    category: item._id,
    revenue: Number(item.revenue.toFixed(2)),
    bookings: item.bookings,
    tickets: item.tickets,
  }));

  return {
    overview: {
      totalEvents: eventStats.totalEvents,
      totalBookings: confirmedGroup.count,
      confirmedBookings: confirmedGroup.count,
      cancelledBookings: cancelledGroup.count,
      totalRevenue: Number(confirmedGroup.revenue.toFixed(2)),
      availableTickets: eventStats.availableTickets,
      totalSeats: eventStats.totalSeats,
      soldTickets: confirmedGroup.tickets,
    },
    bookingTrends,
    revenueByCategory,
    eventOccupancy: eventOccupancyAgg,
    recentBookings,
  };
};

const getAllBookings = async (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.status && ['confirmed', 'cancelled'].includes(query.status)) {
    filter.status = query.status;
  }

  let bookings = await Booking.find(filter)
    .populate('user', 'name email')
    .populate('event', 'eventCode name category venue date time price')
    .sort({ bookingDate: -1 })
    .lean();

  if (query.search && query.search.trim()) {
    const term = query.search.trim().toLowerCase();
    bookings = bookings.filter((b) => {
      const refMatch = b.bookingReference?.toLowerCase().includes(term);
      const userMatch =
        b.user?.name?.toLowerCase().includes(term) ||
        b.user?.email?.toLowerCase().includes(term);
      const eventMatch =
        b.event?.name?.toLowerCase().includes(term) ||
        b.event?.eventCode?.toLowerCase().includes(term);
      return refMatch || userMatch || eventMatch;
    });
  }

  const total = bookings.length;
  const paginated = bookings.slice(skip, skip + limit);

  return {
    bookings: paginated,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

module.exports = {
  getDashboardAnalytics,
  getAllBookings,
};
