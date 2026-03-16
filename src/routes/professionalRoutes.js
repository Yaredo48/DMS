const express = require('express');
const router = express.Router();
const {
  getProfessionals,
  addProfessional,
  removeProfessional,
} = require('../controllers/professionalController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect); // All routes require authentication

router.route('/')
  .get(authorize('director', 'division_head'), getProfessionals)
  .post(authorize('division_head'), addProfessional);

router.route('/:id')
  .delete(authorize('division_head'), removeProfessional);

module.exports = router;
