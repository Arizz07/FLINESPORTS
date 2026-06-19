import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import users from '../models/users.js';

export const register =  async (req,res)=>{
    try {
        const {name,email,phone,password,address} = req.body;
        console.log(email);
        

        const existUser = await users.findOne({ phone });
        console.log(existUser);
        
        if(existUser){
            if(existUser.email === email){
            return res.status(400).json({message:"User already registered with this credentials"});
            }
            return res.status(400).json({message:"User already registered with this credentials"});

        }
        const hashedPassword = await bcrypt.hash(password,10);
        const newUser = new users({
            name,
            email,
            phone,
            password:hashedPassword,
            address,
            
        })
        await newUser.save();
        res.status(201).json({message:"User registered successfully"});


    } catch (error) {
        console.log(error);
        
        res.status(500).json({message:"Internal server error"});
    }
}

export const login = async (req,res)=>{
    try{
        const {loginId,password} = req.body;
        
        const foundUser = await users.findOne({
            $or:[{
                phone:loginId,
            },{
                email:loginId.toLowerCase()
            }]
        });
        
        if(!foundUser){
            return res.status(404).json({message:"User not Found"});
        }
        const matchPassword = await bcrypt.compare(password,foundUser.password);
        if(!matchPassword){
            return res.status(401).json({message:"Invalid credentials"});
        }
        const token = jwt.sign({id:foundUser._id},process.env.JWT_SECRET,{expiresIn:"1d"});
       
        res.status(200).json({message:"Login successful",token,user:foundUser});
    } catch (error) {
        console.log(error);
        
        res.status(500).json({message:"Internal server error"});
    }
}

export const addAddress = async (req,res) =>{
    try{
        const userId = req.user._id;
        let {fullname,phone,line1,line2,city,state,pincode,isDefault} = req.body;
        const user = await users.findById(userId);
        if(user.address.length === 0){
            isDefault = true;
        }
        if(isDefault){
            user.address.forEach(addr => addr.isDefault = false);
        }
        user.address.push({fullname,phone,line1,line2,city,state,pincode,isDefault})
        await user.save();
        res.status(200).json({message:"Address added successfully",address:user.address});

    }catch(err){
        res.status(500).json({message:"Internal Server Error"})
        console.log(err);
        
    }
}

export const getAddresses = async (req,res) =>{
    try{
        
        const userId = req.user._id;
        const user = await users.findById(userId);
        res.status(200).json({address:user.address});
    }catch(err){
        console.log(err);
        
        res.status(500).json({message:"Internal Server Error"})

    }
}

export const deleteAddress = async (req,res) =>{
    try {
        const userId = req.user._id;
        const {addressId} = req.params;
        const user = await users.findById(userId);
        user.address = user.address.filter(add => add._id.toString() !== addressId);
        await user.save();
        res.status(200).json({message:"Address deleted successfully"});
    } catch (err) {
        res.status(500).json({message:"Internal Server Error"})
    }
}

export const setDefaultAddress = async (req,res) =>{
    try{
        const userId = req.user._id;
        const {addressId} = req.params;
        const user = await users.findById(userId);
        user.address.forEach(addr =>{
            if(addr._id.toString() === addressId){
                addr.isDefault = true;
            } else {
                addr.isDefault = false;
            }
           
        });
        await user.save();
        res.status(200).json({message:"Default address set successfully"});
    } catch (err) {
        res.status(500).json({message:"Internal Server Error"})
    }
}

export const updateProfile = async (req,res) =>{
    try {
        const userId = req.user._id;
        const {name,email} = req.body;
        const user = await users.findById(userId);
        if(name) user.name = name;
        if(email) user.email = email;
        await user.save();
        res.status(200).json({message:"Profile updated successfully",user});
    } catch (err) {
         console.log(err);
        res.status(500).json({message:"Internal Server Error"})
    }
}

export const changePassword = async (req,res) =>{
    try {
        const userId = req.user._id;
        const {oldPassword,newPassword} = req.body;
        const user = await users.findById(userId);
        const matchPassword = await bcrypt.compare(oldPassword,user.password);
        if(!matchPassword){
            return res.status(401).json({message:"Old password is incorrect"});
        }
        const hashedPassword = await bcrypt.hash(newPassword,10);
        user.password = hashedPassword;
        await user.save();
        res.status(200).json({message:"Password changed successfully"});
        
    } catch (err) {
        res.status(500).json({message:"Internal Server Error"})
    }
}

export const getUsers = async (req,res) =>{
    try {
        const allUsers = await users.find().select('-password');
        res.status(200).json({users:allUsers})
    } catch (err) {
        res.status(500).json({message:"Internal Server Error"})
    }
}