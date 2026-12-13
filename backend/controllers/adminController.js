const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/adminService');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await adminService.getDashboardAnalytics();
  res.status(200).json({
    success: true,
    data,
  });
});

const getBookings = asyncHandler(async (req, res) => {
  const data = await adminService.getAllBookings(req.query);
  res.status(200).json({
    success: true,
    data,
  });
});

module.exports = {
  getDashboard,
  getBookings,
};
