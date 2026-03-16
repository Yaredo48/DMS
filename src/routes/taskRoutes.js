const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  updateTaskStatus,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getTasks)
  .post(authorize('division_head'), createTask);

router.put('/:id/status', authorize('professional'), updateTaskStatus); // Professionals can update only status

router.route('/:id')
  .put(authorize('division_head'), updateTask)
  .delete(authorize('division_head'), deleteTask);

module.exports = router;
