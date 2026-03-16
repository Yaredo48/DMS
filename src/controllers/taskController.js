const Task = require('../models/Task');
const Project = require('../models/Project');
const Division = require('../models/Division');
const User = require('../models/User');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private (Division Head only)
const createTask = async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, priority, dueDate } = req.body;

    // Verify project exists and belongs to head's division
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const division = await Division.findOne({ head: req.user.id });
    if (!division || division._id.toString() !== project.division.toString()) {
      return res.status(403).json({ message: 'Forbidden: not your division project' });
    }

    // Verify assignedTo is a professional in the same division
    const professional = await User.findById(assignedTo);
    if (!professional || professional.role !== 'professional' || professional.division.toString() !== division._id.toString()) {
      return res.status(400).json({ message: 'Invalid assignee' });
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignedTo,
      assignedBy: req.user.id,
      priority,
      dueDate,
    });

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get tasks (filtered by user role)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'professional') {
      // Professionals see only tasks assigned to them
      filter.assignedTo = req.user.id;
    } else if (req.user.role === 'division_head') {
      // Division heads see tasks from projects in their division
      const division = await Division.findOne({ head: req.user.id });
      if (!division) {
        return res.status(404).json({ message: 'You are not assigned to any division' });
      }
      const projects = await Project.find({ division: division._id }).select('_id');
      const projectIds = projects.map(p => p._id);
      filter.project = { $in: projectIds };
    }
    // Director sees all tasks (no filter)

    const tasks = await Task.find(filter)
      .populate('project', 'name')
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name');

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update task status (for professionals)
// @route   PUT /api/tasks/:id/status
// @access  Private (Professional assigned to task)
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is the assignee
    if (task.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: not your task' });
    }

    task.status = status;
    if (status === 'Done') {
      task.completedAt = Date.now();
    } else {
      task.completedAt = null;
    }

    await task.save();
    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update full task (division head only)
// @route   PUT /api/tasks/:id
// @access  Private (Division Head of that project)
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is division head of that project's division
    const division = await Division.findOne({ head: req.user.id });
    if (!division || division._id.toString() !== task.project.division.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete task (division head only)
// @route   DELETE /api/tasks/:id
// @access  Private (Division Head of that project)
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const division = await Division.findOne({ head: req.user.id });
    if (!division || division._id.toString() !== task.project.division.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await task.remove();
    res.json({ message: 'Task removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTaskStatus,
  updateTask,
  deleteTask,
};
