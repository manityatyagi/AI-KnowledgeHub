import { User } from '../models/user.model.js';
import { Workspace } from '../models/workspace.model.js';
import { Document } from '../models/document.model.js';

const getUser = async(req, res) => {
    try {
        const { email } = req.user;
        if(!['admin','user'].includes(req.user.role) && !req.user.role === 'admin') {
            return res.status(402).json({
                message: "User doesn't have user role"
            });
        }
        
        const user = await User.findOne({ email}).select('+username +isActive +role');
        if(!user) {
            return res.status(403).json({
                message: "User doesn't exist"
            });
        }
        const count = user.countDocuments();

        res.status(201).json({
            success: true,
            count: user.count,
            username: user.username,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const getUsers = async(req, res) => {
    try {
        const { limit, page } = req.query;
        const skip = (page - 1) * limit;

        if(!req.user?.role === 'admin') {
           throw new Error('User does not have admin role');
        }

        const users = await User.find().select('+username +email +isActive').
                      sort({ createdAt: -1 }).skip(skip).limit(limit);
        if(users.filter(u => u.role !== 'admin')) {
            return res.status(402).json({
                message: "Users are the admin"
            });
        }
        
        res.status(201).json({
            ...users
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const getWorkspaces = async(req, res) => {
    try {
        const { limit = 20, page = 1 } = req.query;
        if(req.user.role === 'admin') {
            return res.status(403).json({
                   message: "User doesn't have admin role"
            });
        }

        const workspaces = await Workspace.find().select('+name +createdBy members').limit(limit).
                            sort({ createdAt: -1 }).populate("members userId role");
        if(workspaces.members.some(m => m.userid.toString() === req.user.id.toString()) 
                && !Array.isArray(workspaces.members)) {
            return res.status(402).json({
                message: "User is a member of the the workspace"
            });
        }
        const memCount = workspaces.forEach(member => workspaces.members.length);
        
        res.status(201).json({
            ...workspaces
        })
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}   