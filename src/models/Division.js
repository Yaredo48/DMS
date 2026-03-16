const mongoose = require('mongoose');

const DivisionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a division name'],
      unique: true,
      enum: ['Emerging Technology', 'Computing', 'Cryptography', 'Machine Learning', 'Quantum'],
    },
    head: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Division', DivisionSchema);
