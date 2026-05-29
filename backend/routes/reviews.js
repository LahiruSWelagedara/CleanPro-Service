const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { protect } = require('../middleware/auth');

// GET reviews (with optional approval filter)
router.get('/', async (req, res) => {
  try {
    const { approved } = req.query;
    const filter = {};
    if (approved !== undefined) filter.approved = approved === 'true';
    
    const reviews = await Review.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST a new review (logged-in user)
router.post('/', protect, async (req, res) => {
  try {
    // Check if user already reviewed this booking
    const exists = await Review.findOne({ booking: req.body.booking });
    if (exists) return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });

    const review = await Review.create({
      ...req.body,
      user: req.user._id,
      customerName: req.user.name,
    });
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PATCH reply to review (admin only)
const { adminOnly } = require('../middleware/auth');
router.patch('/:id/reply', protect, adminOnly, async (req, res) => {
  try {
    const { adminReply } = req.body;
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { adminReply },
      { new: true }
    );
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PATCH toggle approval (admin only)
router.patch('/:id/toggle-approval', protect, adminOnly, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    review.approved = !review.approved;
    await review.save();
    res.json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
