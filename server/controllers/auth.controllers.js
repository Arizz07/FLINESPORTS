import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import crypto from 'crypto'
import dotenv from 'dotenv'
dotenv.config()
import users from '../models/users.js';
import { sendEmail } from '../utils/sendEmail.js';
import resetPasswordTemplate from '../utils/EmailTemplates/resetPasswordtemplate.js';
import orders from '../models/orders.js';
import products from '../models/products.js';
import { format } from 'path';

export const register = async (req, res) => {
    try {
        const { name, email, phone, password, address } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();
        const normalizedPhone = phone?.trim();

        const existUser = await users.findOne({
            $or: [{ phone: normalizedPhone }, { email: normalizedEmail }]
        });

        if (existUser) {
            return res.status(400).json({ message: "User already registered with this credentials" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new users({
            name,
            email: normalizedEmail,
            phone: normalizedPhone,
            password: hashedPassword,
            address,

        })
        await newUser.save();
        res.status(201).json({ message: "User registered successfully" });


    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "User already registered with this credentials" });
        }
        console.log(error);

        res.status(500).json({ message: "Internal server error" });
    }
}

export const login = async (req, res) => {
    try {
        const { loginId, password } = req.body;
        const normalizedLoginId = String(loginId ?? '').trim();

        const foundUser = await users.findOne({
            $or: [{
                phone: normalizedLoginId,
            }, {
                email: normalizedLoginId.toLowerCase()
            }]
        });

        if (!foundUser) {
            return res.status(404).json({ message: "User not Found" });
        }
        const matchPassword = await bcrypt.compare(password, foundUser.password);
        if (!matchPassword) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        const token = jwt.sign({ id: foundUser._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
        const safeUser = foundUser.toObject();
        delete safeUser.password;

        res.status(200).json({ message: "Login successful", token, user: safeUser });
    } catch (error) {
        console.log(error);

        res.status(500).json({ message: "Internal server error" });
    }
}

export const addAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        let { fullname, phone, line1, line2, city, state, pincode, isDefault } = req.body;
        const user = await users.findById(userId);
        if (user.address.length === 0) {
            isDefault = true;
        }
        if (isDefault) {
            user.address.forEach(addr => addr.isDefault = false);
        }
        user.address.push({ fullname, phone, line1, line2, city, state, pincode, isDefault })
        await user.save();
        res.status(200).json({ message: "Address added successfully", address: user.address });

    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" })
        console.log(err);

    }
}

export const getAddresses = async (req, res) => {
    try {

        const userId = req.user._id;
        const user = await users.findById(userId);
        res.status(200).json({ address: user.address });
    } catch (err) {
        console.log(err);

        res.status(500).json({ message: "Internal Server Error" })

    }
}

export const deleteAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        const { addressId } = req.params;
        const user = await users.findById(userId);
        user.address = user.address.filter(add => add._id.toString() !== addressId);
        await user.save();
        res.status(200).json({ message: "Address deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" })
    }
}

export const setDefaultAddress = async (req, res) => {
    try {
        const userId = req.user._id;
        const { addressId } = req.params;
        const user = await users.findById(userId);
        user.address.forEach(addr => {
            if (addr._id.toString() === addressId) {
                addr.isDefault = true;
            } else {
                addr.isDefault = false;
            }

        });
        await user.save();
        res.status(200).json({ message: "Default address set successfully" });
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" })
    }
}

export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const { name, email } = req.body;
        const user = await users.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (name) user.name = name;
        if (email) user.email = email.trim().toLowerCase();
        await user.save();
        res.status(200).json({ message: "Profile updated successfully", user });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ message: "Email is already in use" });
        }
        console.log(err);
        res.status(500).json({ message: "Internal Server Error" })
    }
}

export const changePassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { oldPassword, newPassword } = req.body;
        const user = await users.findById(userId);
        const matchPassword = await bcrypt.compare(oldPassword, user.password);
        if (!matchPassword) {
            return res.status(401).json({ message: "Old password is incorrect" });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();
        res.status(200).json({ message: "Password changed successfully" });

    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" })
    }
}

export const getUsers = async (req, res) => {
    try {
        const allUsers = await users.find().select('-password');
        res.status(200).json({ users: allUsers })
    } catch (err) {
        res.status(500).json({ message: "Internal Server Error" })
    }
}

export const forgetPassword = async (req, res) => {
    try {
        const genericMessage = 'If an account exists with this email, a reset link has been sent.';
        const normalizedEmail = req.body.email?.trim().toLowerCase();
        if (!normalizedEmail) {
            return res.status(200).json({ message: genericMessage });
        }

        const foundUser = await users.findOne({ email: normalizedEmail });

        if (!foundUser) {
            return res.status(200).json({ message: genericMessage });
        }
        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        foundUser.resetPasswordToken = hashedToken;
        foundUser.resetPasswordTokenExpires = Date.now() + 1000 * 60 * 15;

        await foundUser.save();
        const clientUrl = (process.env.CLIENT_URL || '').split(',')[0].trim().replace(/\/+$/, '');
        const resetLink = `${clientUrl}/reset-password/${token}`;

        await sendEmail({
            to: foundUser.email,
            subject: 'Reset your Password',
            html: resetPasswordTemplate({
                name: foundUser.name,
                link: resetLink
            })
        })


        res.status(200).json({ message: genericMessage })
    } catch (err) {
        console.log(err);
        
        res.status(500).json({ message: 'internal server error' })
    }
}

export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');
        const foundUser = await users.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordTokenExpires: { $gt: Date.now() }
        });

        if (!foundUser) {
            return res.status(404).json({ message: 'Invalid or expired token' })
        }
        const oldPasswordCheck = await bcrypt.compare(password, foundUser.password)
        if (oldPasswordCheck) {
            return res.status(400).json({
                message: 'Password cannot be same as old password'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        foundUser.password = hashedPassword;
        foundUser.resetPasswordToken = undefined;
        foundUser.resetPasswordTokenExpires = undefined

        await foundUser.save()
        res.status(200).json({ message: 'Password changed Successfully' })
    } catch (err) {
        res.status(500).json({ message: 'internal server error' })
    }
}

export const getAnalytics = async (req,res)=>{
    try {
        const range = req.query.range || '7d';
        let matchDate = new Date();
        let groupId = {}
        if(range === '7d'){
            matchDate.setDate(matchDate.getDate() - 7);
            groupId = {
                $dateToString:{
                    format: '%d %b',
                    date: '$createdAt'
                }
            }
        }else if(range === '30d'){
            matchDate.setDate(matchDate.getDate() - 30);
            groupId = {
                $dateToString:{
                    format: '%d %b',
                    date: '$createdAt'
                }
            }
        }else{
            matchDate.setMonth(matchDate.getMonth() - 11);
            groupId = {
                $dateToString:{
                    format: '%b',
                    date: '$createdAt'
                }
            }
        }
        
        

        const [totalUsers,totalProducts,totalOrders,revenueResult] = await Promise.all([
            users.countDocuments(),
            products.countDocuments(),
            orders.countDocuments(),
            orders.aggregate([
                {
                    $match:{
                        paymentStatus:'paid'
                    }
                },
                {
                    $group:{
                        _id:null,
                        totalRevenue:{
                            $sum:'$totalAmount'
                        }
                    }
                }
            ])
        ])

        const summary = {
            totalUsers,
            totalProducts,
            totalOrders,
            totalRevenue:revenueResult[0]?.totalRevenue || 0
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0)
        const monthStart = new Date(today.getFullYear(),
            today.getMonth(),
            1)

        const [todayRevenue,monthRevenue,paidOrders] = await Promise.all([
            orders.aggregate([
                {
                    $match:{
                        paymentStatus:'paid',
                        createdAt:{
                            $gte:today
                        }

                    }
                },
                {
                $group:{
                    _id:null,
                    revenue:{
                        $sum:'$totalAmount'
                    }
                }
            }
            ]),
            orders.aggregate([
                {
                    $match:{
                        paymentStatus:'paid',
                        createdAt:{
                            $gte:monthStart
                        }
                    }
                },{
                    $group:{
                        _id:null,
                        revenue:{
                            $sum:'$totalAmount'
                        }
                    }
                }
            ]),
            orders.countDocuments({
                paymentStatus:'paid'
            })
        ])
        
        const businessStats = {
            todayRevenue : todayRevenue[0]?.revenue || 0,
            monthRevenue: monthRevenue[0]?.revenue || 0,
            averageOrderValue: paidOrders ? Math.round(summary.totalRevenue / paidOrders) : 0,
            paidOrders
        }
      
        
        const revenueChart = await orders.aggregate([
            {
                $match:{
                    paymentStatus:'paid',
                    createdAt:{
                        $gte:matchDate
                    }
                }
            },
            {
                $group:{
                    _id:groupId,
                    revenue:{
                        $sum:'$totalAmount'
                    },
                    sortDate:{
                        $min:'$createdAt'
                    }
                }
            },
            {
                $sort:{
                    sortDate:1
                }
            }
        ])
        const formattedRevenue = revenueChart.map(item => ({
            date:item._id,
            revenue:item.revenue
        }))

        const orderStatus = await orders.aggregate([
            {
                $group:{
                    _id:'$status',
                    count:{
                        $sum:1
                    }
                }
            }
        ])
        const formattedOrder = orderStatus.map(item=>({
            status:item._id,
            count:item.count
        }))

        const topProducts = await products.find().sort({salesCount:-1}).limit(5).select('pr_name salesCount images')

        const lowStock = await products.find({
            stock:{
                $lte:5
            }
        })
        .sort({stock:1})
        .select('pr_name stock images')

        const recentOrders = await orders.find()
        .sort({createdAt:-1})
        .limit(5)
        .populate('userId','name phone')
        .select('userId totalAmount status createdAt ')
        

        res.status(200).json({summary,businessStats,revenueChart:formattedRevenue,orderStatus:formattedOrder,lowStock,topProducts,recentOrders})
    } catch (err) {
        console.log(err);
        
         res.status(500).json({
            message: "Internal Server Error"
        });

    }
}