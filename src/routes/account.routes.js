const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const accountController = require('../controllers/account.controller');

const router = express.Router();

//POST /api/accounts/ -create a new account
router.post('/', authMiddleware.authMiddleware, accountController.createAccountController);


/**
 * -GET /api/accounts/
 * -GET all accounts of the logged-in user
 * -Protected route, requires authentication
 */
router.get('/', authMiddleware.authMiddleware, accountController.getAllAccountsController);

/**
 * -GET /api/accounts/balance/:accountId
 * 
 * -GET the balance of a specific account
 * -Protected route, requires authentication
 */

router.get("/balance/:accountId", authMiddleware.authMiddleware, accountController.getAccountBalanceController);

module.exports = router;