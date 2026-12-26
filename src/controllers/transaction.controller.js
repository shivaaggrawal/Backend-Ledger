const transactionModel = require('../models/transaction.model');
const ledgerModel = require('../models/ledger.model');
const emailService = require('../services/email.service');
const accountModel = require('../models/account.models');
const mongoose = require('mongoose');

/**
* - Create a new transaction
* THE 10-STEP TRANSFER FLOW:
    * 1. Validate request
    * 2. Validate idempotency key
    * 3. Check account status
    * 4. Derive sender balance from ledger
    * 5. Create transaction (PENDING)
    * 6. Create DEBIT ledger entry
    * 7. Create CREDIT ledger entry
    * 8. Mark transaction COMPLETED
    * 9. Commit MongoDB session
    * 10. Send email notification
*/

async function createTransactionController(req, res) {

    /**
     * Step 1: Validate request
     * Validate that the request body contains all required fields: formAccount, toAccount, amount, and idempotencyKey.
     * If any of these fields are missing, return a 400 Bad Request response with an appropriate error message.
     */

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

    /**
     * Step 2: Validate idempotency key
     */

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "COMPLETED"){
            return res.status(200).json({
                message: "Transaction already completed",
                transaction: isTransactionAlreadyExists
            })
        }

        if(isTransactionAlreadyExists.status === "PENDING"){
            return res.status(200).json({
                message: "Transaction is still pending",
            })
        }

        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(500).json({
                message: "Transaction is failed"
            })
        }

        if(isTransactionAlreadyExists.status === "REVERSED"){
            return res.status(500).json({
                message: "Transaction is reversed"
            })
        }
    }

    /**
     * Step 3: Check account status
     */

    if(fromUserAccount.status != "ACTIVE" || toUserAccount.status != "ACTIVE"){
        return res.status(400).json({
            message: "One or both accounts are not active"
        })
    }

    /**
     * Step 4: Derive sender balance from ledger
     */

    const balance = await fromUserAccount.getBalance();

    if(balance.balance < amount){
        return res.status(400).json({
            message: `Insufficient balance. Current balance is ${balance.balance}`
        })
    }

    /**
     * Step 5: Create transaction (PENDING)
     */

    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel.create({
        fromAccount: formAccount,
        toAccount: toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    }, { session });

    const debitLedgerEntry = await ledgerModel.create({
        account: formAccount,
        type: "DEBIT",
        amount,
        transaction: transaction._id
    }, { session });

    const creditLedgerEntry = await ledgerModel.create({
        account: toAccount,
        type: "CREDIT",
        amount,
        transaction: transaction._id
    }, { session });

    transaction.status = "COMPLETED";
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    /**
     * Step 10: Send email notification
     */

    await emailService.sendTranctionEmail(req.user.email, req.user.name, amount, toAccount)

    return res.status(201).json({
        message: "Tranction completed successfully",
        transaction: transaction
    })
}

async function createInitialFundTransactionController(req, res) {
    const {toAccount, amount, idempotencyKey} = req.body;

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({message: "All fields are required"});
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount,
    })

    if(!toUserAccount){
        return res.status(404).json({message: "Account not found"});
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    if(!fromUserAccount){
        return res.status(404).json({message: "System account not found"});
    }
    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        formAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    })

    await transaction.save({ session });

    await ledgerModel.create([{
        account: fromUserAccount._id,
        amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], {session})

    await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], {session})

    transaction.status = "COMPLETED"
    await transaction.save({ session})

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message: "Initial funds transaction completed successfully",
        transaction
    })

}

module.exports = {createTransactionController, createInitialFundTransactionController}