import express from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import { placeOrder,getMyOrders,getOrders,getAllOrders,updateOrdersStatus,createOrder,verifyPayment } from '../controllers/ordersController.js';

const router = express.Router();

router.post('/', protect,placeOrder);
router.get('/myorders', protect,getMyOrders);
router.get('/:id',protect,getOrders);
router.get('/',protect,adminOnly,getAllOrders);
router.put('/:id',protect,adminOnly,updateOrdersStatus);
router.post('/create-order',protect,createOrder);
router.post('/verify',protect,verifyPayment)


export default router;