const Project = require('../models/Project');
const Division = require('../models/Division');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Division Head only)
const createProject = async (req, res) => {
  try {
    const { name, description, startDate, deadline } = req.body;

    // Get division of logged-in head
    const division = await Division.findOne({ head: req.user.id });
    if (!division) {
      return res.status(404).json({ message: 'You are not assigned to any division' });
    }

    const project = await Project.create({
      name,
      description,
      division: division._id,
      createdBy: req.user.id,
      startDate,
      deadline,
    });

    res.status(201).json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all projects (filtered by user role)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'division_head') {
      const division = await Division.findOne({ head: req.user.id });
      if (!division) {
        return res.status(404).json({ message: 'You are not assigned to any division' });
      }
      filter.division = division._id;
    } else if (req.user.role === 'professional') {
      // Professionals see projects from their division (through tasks? For simplicity, show all projects in their division)
      filter.division = req.user.division;
    }
    // Director sees all (no filter)

    const projects = await Project.find(filter)
      .populate('division', 'name')
      .populate('createdBy', 'name');
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('division', 'name')
      .populate('createdBy', 'name');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check authorization: only director, division head of that division, or professionals in that division can view
    if (req.user.role === 'division_head') {
      const division = await Division.findOne({ head: req.user.id });
      if (!division || division._id.toString() !== project.division._id.toString()) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    } else if (req.user.role === 'professional') {
      if (req.user.division.toString() !== project.division._id.toString()) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    }

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Division Head who created it or director)
const updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user is director or the division head of that project's division
    if (req.user.role !== 'director') {
      const division = await Division.findOne({ head: req.user.id });
      if (!division || division._id.toString() !== project.division.toString()) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Division Head who created it or director)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role !== 'director') {
      const division = await Division.findOne({ head: req.user.id });
      if (!division || division._id.toString() !== project.division.toString()) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    }

    await project.deleteOne();
    res.json({ message: 'Project removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
