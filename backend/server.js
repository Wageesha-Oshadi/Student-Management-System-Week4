
const express = require('express');
const cors = require('cors');
const app = express();

// Import Database Connection
require('./config/db');

// Import Student Routes
const studentRoutes = require('./routes/studentRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get('/', (req, res) => {
    res.send('Student Management REST API is Running!');
});

// Student API Routes
app.use('/api/students', studentRoutes);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
