const express = require('express');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth.routes'); 


const app = express(); //create the server instance

app.use(express.json()); // Middleware to parse JSON request bodies
app.use(cookieParser()); // Middleware to parse cookies

// Use the auth routes
app.use('/api/auth', authRoutes);

module.exports = app;