import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        minLength: [8, "Email must be at least 8 characters long"]
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ['admin','user'],
        default: 'user',
        required: true
    },
    avatarUrl: {
        type: String,
        default: ''
    },
    aiCredits: {
        type: Number,
        default: 10
    },
    isActive: {
        type: Boolean,
        default: false
    }
}, {timestamps: true});

userSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

userSchema.methods.comparePassword = async function(passwordCheck) {
    return await bcrypt.compare(passwordCheck, this.password);
}

const User = mongoose.model("User", userSchema);
export default User;