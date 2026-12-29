import express from 'express';
import { addAddress, changePassword, deleteAddress, forgetPassword, getAddresses, getAnalytics, getUsers, login,register, resetPassword, setDefaultAddress, updateProfile } from '../controllers/auth.controllers.js';
import { adminOnly, protect } from '../middleware/auth.js';
import { sendEmail } from '../utils/sendEmail.js';

const router = express.Router();

router.post('/register',register);
router.post('/login',login);
router.post('/address',protect,addAddress);
router.get('/address',protect, getAddresses);
router.put('/update-profile',protect,updateProfile);
router.put('/change-password',protect,changePassword);
router.delete('/address/:addressId',protect, deleteAddress);
router.post('/set-default/:addressId',protect, setDefaultAddress);
router.get('/admin/users',protect,adminOnly,getUsers)
router.post('/forget-password',forgetPassword)
router.post('/reset-password/:token',resetPassword)
router.get('/analytics',protect,adminOnly,getAnalytics)

export default router;