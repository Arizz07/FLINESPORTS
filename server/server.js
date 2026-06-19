import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import ordersRoutes from './routes/ordersRoutes.js';
import reviewsRoutes from './routes/reviewsRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';


dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3000

app.use('/api/auth',authRoutes);
app.use('/api/products',productRoutes);
app.use('/api/cart',cartRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/reviews',reviewsRoutes);
app.use('/api/category',categoryRoutes);


app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
})

