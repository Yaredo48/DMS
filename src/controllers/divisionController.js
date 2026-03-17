const Division = require('../models/Division');
const User = require('../models/User');

// @desc    Create a new division
// @route   POST /api/divisions
// @access  Private (Director only)
const createDivision = async (req, res) => {
  try {
    const { name, headId } = req.body;

    // Check if division already exists
    const divisionExists = await Division.findOne({ name });
    if (divisionExists) {
      return res.status(400).json({ message: 'Division already exists' });
    }

    // Check if head exists and is a division_head
    const head = await User.findById(headId);
    if (!head) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (head.role !== 'division_head') {
      return res.status(400).json({ message: 'Selected user is not a division head' });
    }

    // Check if head is already assigned to another division
    const existingDivision = await Division.findOne({ head: headId });
    if (existingDivision) {
      return res.status(400).json({ message: 'This division head is already assigned to a division' });
    }

    const division = await Division.create({
      name,
      head: headId,
    });

    // Update the user's division field
    head.division = division._id;
    await head.save();

    res.status(201).json(division);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all divisions
// @route   GET /api/divisions
// @access  Private (Director and Division Heads)
const getDivisions = async (req, res) => {
  try {
    let filter = {};

    // If user is division head, only show their division
    if (req.user.role === 'division_head') {
      filter.head = req.user.id;
    }

    const divisions = await Division.find(filter).populate('head', 'name email');
    res.json(divisions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single division by ID
// @route   GET /api/divisions/:id
// @access  Private (Director and Division Heads)
const getDivisionById = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id).populate('head', 'name email');

    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }

    // If user is division head, ensure they only access their own division
    if (req.user.role === 'division_head' && division.head._id.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: You can only view your own division' });
    }

    res.json(division);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update division
// @route   PUT /api/divisions/:id
// @access  Private (Director only)
const updateDivision = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id);
    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }

    const { name, headId } = req.body;

    // If head is being updated
    if (headId && headId.toString() !== division.head.toString()) {
      const newHead = await User.findById(headId);
      if (!newHead || newHead.role !== 'division_head') {
        return res.status(400).json({ message: 'Invalid division head' });
      }

      // Check if new head already leads another division
      const existingDivision = await Division.findOne({ head: headId });
      if (existingDivision && existingDivision._id.toString() !== req.params.id) {
        return res.status(400).json({ message: 'This division head is already assigned to another division' });
      }

      // Remove division reference from old head
      const oldHead = await User.findById(division.head);
      if (oldHead) {
        oldHead.division = null;
        await oldHead.save();
      }

      // Update new head's division
      newHead.division = division._id;
      await newHead.save();

      division.head = headId;
    }

    if (name) division.name = name;

    const updatedDivision = await division.save();
    res.json(updatedDivision);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete division
// @route   DELETE /api/divisions/:id
// @access  Private (Director only)
const deleteDivision = async (req, res) => {
  try {
    const division = await Division.findById(req.params.id);
    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }

    // Remove division reference from head
    const head = await User.findById(division.head);
    if (head) {
      head.division = null;
      await head.save();
    }

    // Also remove division from all professionals (optional, but good)
    await User.updateMany(
      { division: division._id, role: 'professional' },
      { $set: { division: null } }
    );

    await division.deleteOne();
    res.json({ message: 'Division removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createDivision,
  getDivisions,
  getDivisionById,
  updateDivision,
  deleteDivision,
};
