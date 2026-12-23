const userModel = require("../models/user.models");
const jwt = require("jsonwebtoken")
const emailService = require("../services/email.service");

async function registerUser(req, res) {
    try {
        const { email, name, password } = req.body || {};
        const missingFields = [];

        if (typeof email !== "string" || !email.trim()) missingFields.push("email");
        if (typeof name !== "string" || !name.trim()) missingFields.push("name");
        if (typeof password !== "string" || !password.trim()) missingFields.push("password");

        if (missingFields.length) {
            return res.status(400).json({
                message: "Email, name, and password are required",
                missingFields
            });
        }

        // Check if the user already exists
        const isExists = await userModel.findOne({ email });

        if (isExists) {
            return res.status(422).json({
                message: "User already exists",
                status: "failed"
            });
        }

        // Create and save the new user before responding
        const user = new userModel({
            email,
            name,
            password
        });

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        await user.save();

        res.cookie("token", token);
        res.status(201).json({
            message: "User registered successfully",
            user: {
                _id: user._id,
                email: user.email,
                name: user.name
            },
            token
        });

        void emailService.sendRegistrationEmail(user.email, user.name)
            .catch((error) => console.error("Error sending registration email:", error));
        return;
    } catch (error) {
        if (error && error.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid registration data",
                errors: Object.values(error.errors).map((validationError) => validationError.message)
            });
        }

        if (error && error.code === 11000) {
            return res.status(422).json({
                message: "User already exists",
                status: "failed"
            });
        }

        console.error("Error registering user:", error);
        return res.status(500).json({ message: "Error registering user" });
    }
}

async function userLoginController(req, res){
    const {email, password } = req.body;

    const user = await userModel.findOne({email}).select("+password")

    if(!user){
        return res.status(401).json({message: "Invalid email or password"})
    }

    const isValidPassword = await user.comparePassword(password)
        if(!isValidPassword){
            return res.status(401).json({message: "Invalid email or password"})
        };

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie("token", token);
        return res.status(200).json({
            message: "User logged in successfully",
            user: {
                _id: user._id,
                email: user.email,
                name: user.name
            },
            token
        });
}

module.exports = { registerUser, loginUser: userLoginController };