import React from 'react'
import { BrowserRouter,Route,Routes } from 'react-router-dom'
import Navbar from './pages/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Orders from './pages/Orders'
import Cart from './pages/Cart'
import Profile from './pages/Profile'
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import ProtectedRoute from './Components/ProtectedRoute'
import AdminDashboard from './pages/AdminDashboard'
import ForgetPassword from './pages/ForgetPassword'
import ResetPassword from './pages/ResetPassword'

export default function App() {
  return (
   <BrowserRouter>
    <Navbar />
    <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<Login />} />
        <Route path='/products' element={<Products />} />
        <Route path='/products/:id' element={<ProductDetail />} />
        <Route path='/orders' element={<Orders />} />
        <Route path='/cart' element={<Cart />} />
        <Route path='/profile' element={<Profile />} />
        <Route path='/checkout' element={<Checkout />} />
        <Route path='/order-success' element={<OrderSuccess />} />
        <Route path='/forgot-password' element={<ForgetPassword />} />
        <Route path='/reset-password/:token' element={<ResetPassword />} />

        {/* admin only routes */}
        <Route path='/admin' element={
          <ProtectedRoute adminOnly={true}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        {/* <Route path='/admin' element={
          <ProtectedRoute>

          </ProtectedRoute>
        } /> */}
    </Routes>
   </BrowserRouter>
  )
}

