import User from '../models/user.model.js';
import jwt from 'jsonwebtoken';

const verifyToken = async(req, res, next) => {
    let token;

    try {
        if(req.headers?.authorization && 
                        req.headers.authorization.startsWith('Bearer')) {
            token = await req.headers.authorization.split('')[0];
        }
        else if(req?.cookies?.jwt) {
            token = req.cookies.jwt;    
        }
           const decoded = jwt.verify(token, process.env.JWT_SECRET);
           const user = await User.findById(decoded.id).populate("username email isActive");
           if(!user) {
              throw new Error("User doesn't exists");
           }
           req.user = decoded;
           next();
    } 
    catch (error) {
        return res.status(500);
        throw new Error(error.message);        
    }
}

export default verifyToken;