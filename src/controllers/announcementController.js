const Announcement = require('../models/Announcement');
const Division = require('../models/Division');

// @desc    Create an announcement
// @route   POST /api/announcements
// @access  Private (Director or Division Head)
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, targetDivisionId } = req.body;

    let targetDivision = targetDivisionId || null;

    // If user is division head, they can only post to their own division
    if (req.user.role === 'division_head') {
      const division = await Division.findOne({ head: req.user.id });
      if (!division) {
        return res.status(404).json({ message: 'You are not assigned to any division' });
      }
      // Force targetDivision to be their division
      targetDivision = division._id;
    }

    const announcement = await Announcement.create({
      title,
      content,
      postedBy: req.user.id,
      targetDivision,
    });

    res.status(201).json(announcement);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get announcements for current user
// @route   GET /api/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'director') {
      // Director sees all announcements
      // No filter
    } else {
      // Division head and professionals see:
      // - global announcements (targetDivision = null)
      // - announcements for their own division
      const userDivision = req.user.division;
      filter.$or = [{ targetDivision: null }];
      if (userDivision) {
        filter.$or.push({ targetDivision: userDivision });
      }
    }

    const announcements = await Announcement.find(filter)
      .populate('postedBy', 'name')
      .populate('targetDivision', 'name')
      .sort('-createdAt');

    res.json(announcements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete an announcement (only director or the one who posted)
// @route   DELETE /api/announcements/:id
// @access  Private
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    // Allow if user is director or the poster
    if (req.user.role !== 'director' && announcement.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await announcement.remove();
    res.json({ message: 'Announcement deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
};
