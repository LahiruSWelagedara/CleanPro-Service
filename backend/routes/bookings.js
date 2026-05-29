const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { protect, adminOnly } = require('../middleware/auth');

const bookingValidation = [
  body('serviceId').notEmpty().withMessage('Service is required'),
  body('address.street').trim().notEmpty().withMessage('Street address is required'),
  body('address.city').trim().notEmpty().withMessage('City is required'),
  body('address.postalCode').trim().notEmpty().withMessage('Postal code is required'),
  body('scheduledDate').isISO8601().withMessage('Valid date is required'),
  body('scheduledTime').notEmpty().withMessage('Time is required'),
];

// POST create booking (logged-in customers)
router.post('/', protect, bookingValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  try {
    const service = await Service.findById(req.body.serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    const booking = new Booking({
      service: service._id,
      serviceName: service.name,
      servicePrice: service.price,
      user: req.user._id,
      customer: {
        name: req.user.name,
        email: req.user.email,
        phone: req.body.customer?.phone || req.user.phone || '',
      },
      address: req.body.address,
      scheduledDate: req.body.scheduledDate,
      scheduledTime: req.body.scheduledTime,
      notes: req.body.notes || '',
    });
    await booking.save();
    res.status(201).json({
      success: true,
      message: 'Booking confirmed!',
      data: { bookingRef: booking.bookingRef, status: booking.status, _id: booking._id },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// GET my bookings (customer)
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('service', 'name icon image category')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET all bookings (admin only)
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate('service', 'name icon category')
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ success: true, data: bookings, pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET stats (admin)
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [total, pending, confirmed, inProgress, completed, cancelled] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.countDocuments({ status: 'in-progress' }),
      Booking.countDocuments({ status: 'completed' }),
      Booking.countDocuments({ status: 'cancelled' }),
    ]);
    const revenue = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'in-progress', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$servicePrice' } } },
    ]);
    res.json({ success: true, data: { total, pending, confirmed, inProgress, completed, cancelled, revenue: revenue[0]?.total || 0 } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH update status (admin)
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE booking (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;