const express = require('express');
const router = express.Router();
const {
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getAnnouncements)
  .post(authorize('director', 'division_head'), createAnnouncement);

router.route('/:id')
  .delete(deleteAnnouncement); // Director or poster

module.exports = router;
