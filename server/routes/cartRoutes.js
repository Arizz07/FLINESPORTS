import express from 'express';
import { addToCart,getCart,updateCart,removeCart } from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';


const router = express.Router();

router.post('/',protect,addToCart);
router.get('/',protect,getCart);
router.put('/update/:pr_id',protect,updateCart)
router.delete('/delete/:pr_id',protect,removeCart)

export default router;