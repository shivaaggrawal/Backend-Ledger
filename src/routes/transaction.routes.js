const {Router} = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const transactionController = require('../controllers/transaction.controller');

const transactionRoutes = Router();

/**
 * -create a new transaction
 */
transactionRoutes.post('/', authMiddleware.authMiddleware,transactionController.createTransactionController)

/**
 * POST /api/transactions/system/initial-funds
 * This route is used to create an initial fund transaction for system users.
 */

transactionRoutes.post('/system/initial-funds', authMiddleware.authSystemUserMiddleware, transactionController.createInitialFundTransactionController)

module.exports = transactionRoutes;