const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({

    formAccount: {
        tyepe: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: true,
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
            message: "Status can be either pending, completed, failed or reversed"
        },
        default: "PENDING"
    },
    amount: {
        type: Number,
        required: [true, "Amount is required"],
        min: [0, "Amount must be greater than 0"]
    },
    idempotencyKey: {
        type: String,
        required: [true, "Idempotency key is required"],
        index: true,
        unique: true
    }

}, {
    timestamps: true
})

const transactionModel = mongoose.model("Transaction", transactionSchema);
module.exports = transactionModel;