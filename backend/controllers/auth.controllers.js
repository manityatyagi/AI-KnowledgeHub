import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';

const register = async(req, res) => {
    try {
        const { email, username, password } = req.body
        if(!email && !username && !password) {
            return res.status(401).json({
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });
        if(existingUser) {
            return res.status(403).json({
                message: "User already exists"
            });
        }

        const user = await User.create({
            username: username,
            email: email,
            password: password,
            isActive: false
        });
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        await user.save();

        if(!user) {
            return res.status(403).json({
                message: "Cannot create user"
            });
        }
        
        res.status(201).json({
            success: true,
            token: user.token,
            username: user.username,
            email: user.email,
            status: user.isActive == 'true' ? 'Active' : 'Unactive',
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const login = async(req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email }).select('+password');

        if(!user || !user.comparePassword(req.body.password)) {
            return res.status(403).json({
                message: "Invalid credentials"
            })
        }
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(201).json({
            success: true,
            token: user.token,
            username: user.username,
            email: user.email
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const updateProfile = async(req, res) => {
    try {
        const { newpassword, currentpassword } = req.body;
        const { email } = req.user;
        if(!currentpassword && !newpassword) {
            return res.status(401).json({
                message: "Fields are required"
            });
        }

        const user = await User.findone({ email }).select("+password")
        if(!user && !user.comparePassword(currentpassword)) {
            return res.status(403).json({
                message: 'Invalid password or email'
            });
        }

        user.password = newpassword;
        await user.save();

        res.status(201).json({ user });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const getProfile = async(req, res) => {
    try {
        const { email } = req.user;
        const user = await User.findone({ email }).select("+username +isActive +avatarUrl");
        if(!user) {
            return res.status(403).json({
                message: 'Cannot get the user'
            });
        }

        res.status(201).json({
            username: user.username,
            status: user.isActive == 'true' ? 'Active' : 'Inactive',
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const logout = async(req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findone({ email }).select("+username +isActive +createdAt");

        if(!user) {
            return res.status(403).json({
                message: "User doesn't  exist"
            });
        }
        const activeStatus = user.map(a => a.isActive === true ? a.isActive = !isActive : a.isActive = isActive);
        user.isActive = activeStatus;
        await user.save();

        res.status(201).json({
            status: success,
            message: "User successfullly logged out"
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}