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

const rateLimit = require('express-rate-limit');
const xss = require('xss-clean');

// Rate limiting
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Data sanitization against XSS
app.use(xss());

app.use(cors());
app.use(morgan('dev'));
// Mount routes
app.use('/api/auth', require('./src/routes/authRoutes'));

app.use('/api/divisions', require('./src/routes/divisionRoutes'));
app.use('/api/professionals', require('./src/routes/professionalRoutes'));

app.use('/api/projects', require('./src/routes/projectRoutes'));
app.use('/api/tasks', require('./src/routes/taskRoutes'));

app.use('/api/announcements', require('./src/routes/announcementRoutes'));

app.use('/api/reports', require('./src/routes/reportRoutes'));



// Mount routes (we'll add later)
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Error handling middleware (to be added later)
const errorHandler = require('./src/middleware/errorMiddleware');
// ... after routes
app.use(errorHandler);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
