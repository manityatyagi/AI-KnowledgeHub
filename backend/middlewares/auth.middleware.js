import { User } from '../models/user.model.js';
import jwt from 'jsonwebtoken';

const verifyToken = async(req, res, next) => {
    let token = undefined;

    try {
        const authHeader = req.headers?.authorization || '';
        if (authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        } else if (req?.cookies?.jwt) {
            token = req.cookies.jwt;
        }

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select('+email +username +isActive');
        if (!user) {
            return res.status(401).json({ message: 'Invalid token' });
        }
        req.user = { id: user._id.toString(), email: user.email, username: user.username };
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
}

export { verifyToken };