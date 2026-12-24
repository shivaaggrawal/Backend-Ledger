const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    status:{
        type: String,
        enum:{
            values: ["ACTIVE","FROZEN", "CLOSED"],
            message:"Status can be either active, frozen or closed",
        },
        default: "ACTIVE"
    },
    currency: {
        type: String,
        required: [true, "Currency is required"],
        default: "INR",
    }
},{
    timestamps: true
})
 
accountSchema.index({ user: 1, status: 1 });

const accountModel = mongoose.model("Account", accountSchema);
module.exports = accountModel;