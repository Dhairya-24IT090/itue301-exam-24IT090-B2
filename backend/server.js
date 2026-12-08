// Entry point for the SwiftParcel REST API.
// Middleware order matters: requestLogger -> cors -> express.json -> routers -> 404 handler -> error handler.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

// Register the notification listener exactly once, before any request can book a parcel.
require('./listeners/notificationListener');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Log every request first so its response time covers the whole pipeline.
app.use(requestLogger);

// 2. Allow the React dev server to call this API from another origin.
app.use(cors());

// 3. Parse JSON bodies into req.body.
app.use(express.json());

// 4. All API routes live under /api/v1.
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 5. Unknown routes and errors are handled last, in that order.
app.use(notFound);
app.use(errorHandler);

// Connect to MongoDB first: without the database the API cannot serve anything.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftParcel API listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start the API:', error.message);
    process.exit(1);
  });
