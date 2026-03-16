const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./src/config/db');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security & logging middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
// Mount routes
app.use('/api/auth', require('./src/routes/authRoutes'));

app.use('/api/divisions', require('./src/routes/divisionRoutes'));
app.use('/api/professionals', require('./src/routes/professionalRoutes'));

app.use('/api/projects', require('./src/routes/projectRoutes'));
app.use('/api/tasks', require('./src/routes/taskRoutes'));

app.use('/api/announcements', require('./src/routes/announcementRoutes'));

// Mount routes (we'll add later)
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error handling middleware (to be added later)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
