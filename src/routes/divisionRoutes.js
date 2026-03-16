const express = require('express');
const router = express.Router();
const {
  createDivision,
  getDivisions,
  getDivisionById,
  updateDivision,
  deleteDivision,
} = require('../controllers/divisionController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes below require authentication
router.use(protect);

// Director-only routes
router.route('/')
  .get(authorize('director', 'division_head'), getDivisions)
  .post(authorize('director'), createDivision);

router.route('/:id')
  .get(authorize('director', 'division_head'), getDivisionById)
  .put(authorize('director'), updateDivision)
  .delete(authorize('director'), deleteDivision);

module.exports = router;
