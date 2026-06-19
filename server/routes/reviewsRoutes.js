import express from 'express';
import { protect } from '../middleware/auth.js';
import { createReview,getReviews } from '../controllers/reviewController.js';

const router = express.Router();

router.post('/:pr_id',protect,createReview);
router.get('/:pr_id',getReviews);

export default router;