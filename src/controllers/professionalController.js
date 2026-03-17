const User = require('../models/User');
const Division = require('../models/Division');

// @desc    Get all professionals (optionally filter by division)
// @route   GET /api/professionals
// @access  Private (Director, Division Heads)
const getProfessionals = async (req, res) => {
  try {
    let filter = { role: 'professional' };

    // If user is division head, only show professionals in their division
    if (req.user.role === 'division_head') {
      const division = await Division.findOne({ head: req.user.id });
      if (!division) {
        return res.status(404).json({ message: 'You are not assigned to any division' });
      }
      filter.division = division._id;
    }

    const professionals = await User.find(filter).select('-password').populate('division', 'name');
    res.json(professionals);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add a professional to a division (create user with role professional)
// @route   POST /api/professionals
// @access  Private (Division Head only)
const addProfessional = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Get the division of the logged-in division head
    const division = await Division.findOne({ head: req.user.id });
    if (!division) {
      return res.status(404).json({ message: 'You are not assigned to any division' });
    }

    // Check if division already has 8 professionals (max limit)
    const professionalCount = await User.countDocuments({
      role: 'professional',
      division: division._id,
    });
    if (professionalCount >= 8) {
      return res.status(400).json({ message: 'Division already has maximum 8 professionals' });
    }

    const professional = await User.create({
      name,
      email,
      password,
      role: 'professional',
      division: division._id,
    });

    res.status(201).json({
      _id: professional._id,
      name: professional.name,
      email: professional.email,
      role: professional.role,
      division: professional.division,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Remove a professional from division (or delete user)
// @route   DELETE /api/professionals/:id
// @access  Private (Division Head of that division)
const removeProfessional = async (req, res) => {
  try {
    const professional = await User.findById(req.params.id);

    if (!professional) {
      return res.status(404).json({ message: 'Professional not found' });
    }

    // Ensure user is a professional
    if (professional.role !== 'professional') {
      return res.status(400).json({ message: 'User is not a professional' });
    }

    // Get division of logged-in head
    const division = await Division.findOne({ head: req.user.id });
    if (!division) {
      return res.status(404).json({ message: 'You are not assigned to any division' });
    }

    // Ensure professional belongs to this head's division
    if (professional.division.toString() !== division._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: not your division' });
    }

    await professional.deleteOne();
    res.json({ message: 'Professional removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getProfessionals,
  addProfessional,
  removeProfessional,
};

