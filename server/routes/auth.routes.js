import express from 'express';
import { addAddress, changePassword, deleteAddress, getAddresses, getUsers, login,register, setDefaultAddress, updateProfile } from '../controllers/auth.controllers.js';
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

router.get('/mail-test',async(req,res)=>{
    try {
        await sendEmail({
            to:`arisachi7201@gmail.com`,
            subject:'Test Email',
            html: `
        <h2>🎉 Email Working!</h2>
        <p>Ariizz Ussarraaaaaaaa</p>
        <p>
        <p>Poiii Pani Nokkraa</p>`,
        })
        res.status(200).json({message:'Email Sent'})
    } catch (error) {
        res.status(500).json({message:'something went wrong'})
    }
})

export default router;