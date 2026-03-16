const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Division = require('../models/Division');

// @desc    Get summary report for director
// @route   GET /api/reports/summary
// @access  Private (Director only)
const getSummaryReport = async (req, res) => {
  try {
    const divisions = await Division.find().populate('head', 'name');

    const report = [];

    for (const div of divisions) {
      const professionals = await User.countDocuments({
        role: 'professional',
        division: div._id,
      });

      const projects = await Project.find({ division: div._id });
      const projectCount = projects.length;
      const activeProjects = projects.filter(p => p.status !== 'Completed').length;

      const tasks = await Task.find({ project: { $in: projects.map(p => p._id) } });
      const totalTasks = tasks.length;
      const overdueTasks = tasks.filter(t => t.dueDate && t.dueDate < new Date() && t.status !== 'Done').length;

      report.push({
        division: div.name,
        head: div.head ? div.head.name : 'Not assigned',
        professionals,
        projects: projectCount,
        activeProjects,
        tasks: totalTasks,
        overdueTasks,
      });
    }

    res.json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getSummaryReport };
