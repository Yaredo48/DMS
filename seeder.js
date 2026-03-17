const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Division = require('./src/models/Division');

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dms');
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    await Division.deleteMany({});
    console.log('Existing data cleared');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create users first (without division for director)
    const users = await User.insertMany([
      {
        name: 'Director User',
        email: 'director@test.com',
        password: hashedPassword,
        role: 'director',
      },
      {
        name: 'Division Head User',
        email: 'divisionhead@test.com',
        password: hashedPassword,
        role: 'division_head',
      },
      {
        name: 'Professional User',
        email: 'professional@test.com',
        password: hashedPassword,
        role: 'professional',
      },
    ]);
    console.log('Users created');

    // Get user IDs
    const director = users.find(u => u.role === 'director');
    const divisionHead = users.find(u => u.role === 'division_head');

    // Create divisions with the head reference
    const divisions = await Division.insertMany([
      { name: 'Computing', head: divisionHead._id },
      { name: 'Machine Learning', head: divisionHead._id },
      { name: 'Quantum', head: divisionHead._id },
    ]);
    console.log('Divisions created');

    // Update division_head user's division
    await User.findByIdAndUpdate(divisionHead._id, { division: divisions[0]._id });
    await User.findByIdAndUpdate(users.find(u => u.role === 'professional')._id, { division: divisions[0]._id });
    console.log('Users updated with divisions');

    console.log('\n=== Test Credentials ===');
    console.log('Director: director@test.com / password123');
    console.log('Division Head: divisionhead@test.com / password123');
    console.log('Professional: professional@test.com / password123');
    console.log('========================\n');

    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedData();
