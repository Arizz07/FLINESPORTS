import jwt from 'jsonwebtoken';
import users from '../models/users.js';

export const protect = async (req,res,next)=>{
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if(!token){
            return res.status(401).json({message:"Not logged in"})
        }
        const decoded =  jwt.verify(token,process.env.JWT_SECRET);
        req.user = await users.findById(decoded.id).select("-password");
        next();
    } catch (error) {
        return res.status(401).json({message:"Invalid token"}); 
    }
}

export const adminOnly = (req,res,next)=>{
    if(req.user.role !== "admin"){
        return res.status(403).json({message:"Access denied"});
    }
    next();
}