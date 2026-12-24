const transactionModel = require('../models/transaction.model');
const ledgerModel = require('../models/ledger.model');
const emailService = require('../services/email.service');
const accountModel = require('../models/account.models');

async function createTransactionController(req, res) {
    const {formAccount, toAccount, amount, idempotencyKey} = req.body;

    if(!formAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message: "All fields are required"});
    }

    const fromUserAccount = await accountModel.findOne({
        _id: formAccount,
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(!fromUserAccount || !toUserAccount) {
        return res.status(404).json({message: "One or both accounts not found"});
    }
}