const express = require('express');
const cookieParser = require('cookie-parser');



const app = express(); //create the server instance

app.use(express.json()); // Middleware to parse JSON request bodies
app.use(cookieParser()); // Middleware to parse cookies

// Import routes
const authRoutes = require('./routes/auth.routes'); 
const accountRoutes = require('./routes/account.routes');
const transactionRoutes = require('./routes/transaction.routes');

//USE routes
app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);

module.exports = app;