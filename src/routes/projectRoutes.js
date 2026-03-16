const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getProjects) // All authenticated users can view projects (with filters)
  .post(authorize('division_head'), createProject);

router.route('/:id')
  .get(getProjectById)
  .put(authorize('director', 'division_head'), updateProject)
  .delete(authorize('director', 'division_head'), deleteProject);

module.exports = router;
