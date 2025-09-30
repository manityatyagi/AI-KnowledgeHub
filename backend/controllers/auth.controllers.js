import { User } from '../models/user.model.js';
import jwt from 'jsonwebtoken';

const register = async(req, res) => {
    try {
        const { email, username, name, password } = req.body;
        const finalUsername = username || name;
        if(!email || !finalUsername || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ email });
        if(existingUser) {
            return res.status(403).json({
                message: "User already exists"
            });
        }
        const usernameExists = await User.findOne({ username: finalUsername });
        if (usernameExists) {
            return res.status(409).json({ message: "Username already in use" });
        }

        const user = await User.create({ username: finalUsername, email, password, isActive: true });
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not set');
            return res.status(500).json({ message: 'Server configuration error' });
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(201).json({
            success: true,
            token,
            username: user.username,
            email: user.email,
            status: user.isActive ? 'Active' : 'Inactive',
        });
    } catch (error) {
        // Handle duplicate key errors gracefully
        if (error && error.code === 11000) {
            const fields = Object.keys(error.keyPattern || {});
            const which = fields.length ? fields.join(', ') : 'field';
            return res.status(409).json({ message: `${which} already exists` });
        }
        console.error(error.message);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const login = async(req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }
        const user = await User.findOne({ email }).select('+password');
        const isValid = user ? await user.comparePassword(password) : false;
        if(!user || !isValid) {
            return res.status(401).json({ message: "Invalid credentials" })
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(200).json({ success: true, token, username: user.username, email: user.email });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json(
            { message: 'Internal server error' }
        );
    }
}

const updateProfile = async(req, res) => {
    try {
        const { newpassword, currentpassword, name, username, email: newEmail } = req.body;
        const { email } = req.user;

        const user = await User.findOne({ email }).select("+password");
        if(!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (name || username) {
            user.username = username || name;
        }
        if (newEmail && newEmail !== user.email) {
            const emailExists = await User.findOne({ email: newEmail });
            if (emailExists) {
                return res.status(409).json({ message: 'Email already in use' });
            }
            user.email = newEmail;
        }

        if (newpassword || currentpassword) {
            if (!currentpassword || !newpassword) {
                return res.status(400).json({ message: 'Current and new password are required' });
            }
            const isValid = await user.comparePassword(currentpassword);
            if (!isValid) {
                return res.status(401).json({ message: 'Invalid current password' });
            }
            user.password = newpassword;
        }

        await user.save();
        res.status(200).json({ success: true, username: user.username, email: user.email });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const getProfile = async(req, res) => {
    try {
        const { email } = req.user;
        const user = await User.findOne({ email }).select("username isActive avatarUrl createdAt");
        if(!user) {
            return res.status(404).json({ message: 'Cannot get the user' });
        }

        res.status(200)
        .json({ username: user.username, 
            status: user.isActive ? 'Active' : 'Inactive',
            avatarUrl: user.avatarUrl, 
            createdAt: user.createdAt 
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

const logout = async(req, res) => {
    try {
        const { email } = req.user;
        const user = await User.findOne({ email }).select("username isActive createdAt");
        if(!user) {
            return res.status(404).json({ message: "User doesn't exist" });
        }
        user.isActive = false;
        await user.save();

        res.status(200).json({
            success: true,
            message: "User successfully logged out", 
            status: user.isActive ? "Active" : "Inactive" }
        );
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

export { login, logout, register, updateProfile, getProfile }