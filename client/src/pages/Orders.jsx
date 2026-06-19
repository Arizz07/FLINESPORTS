// src/pages/Orders.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Orders() {
  const { user} = useAuth()
  const navigate = useNavigate()
  const [loading ,setLoading] = useState(true)
  const [orders,setOrders] = useState([])
  const [selected,setSelected] = useState(null)
  useEffect(()=>{
    if(!user) return navigate('/login')
      fetchOrders()
  },[])

  const fetchOrders = async ()=>{
    try {
      const res = await axios.get('/orders/myorders/')
      setOrders(res.data.orders || [])

    } catch (err) {
      setOrders([])
    }finally{
      setLoading(false)
    }
  }

   const statusConfig = {
        pending:   { color: 'text-yellow-400',  bg: 'bg-yellow-400/10',  border: 'border-yellow-400/30',  label: 'Pending',   step: 0 },
        confirmed: { color: 'text-blue-400',    bg: 'bg-blue-400/10',    border: 'border-blue-400/30',    label: 'Confirmed', step: 1 },
        shipped:   { color: 'text-purple-400',  bg: 'bg-purple-400/10',  border: 'border-purple-400/30',  label: 'Shipped',   step: 2 },
        delivered: { color: 'text-green-400',   bg: 'bg-green-400/10',   border: 'border-green-400/30',   label: 'Delivered', step: 3 },
    }
    const steps = ['Pending', 'Confirmed', 'Shipped', 'Delivered']

  
   
    if(loading) return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
    )

    if(orders.length === 0) return (
        <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-4 text-white">
            <span className="text-7xl">📦</span>
            <h2 className="text-2xl font-bold">No orders yet!</h2>
            <p className="text-gray-400">Start shopping to see your orders here</p>
            <button
                onClick={() => navigate('/products')}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105">
                Shop Now →
            </button>
        </div>
    )

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white">

            {/* ── ORDER DETAIL POPUP ── */}
            {selected && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4">
                    <div className="bg-[#13131a] border border-white/10 rounded-3xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">

                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-lg">Order <span className="text-orange-500">Details</span></h2>
                            <button
                                onClick={() => setSelected(null)}
                                className="text-gray-400 hover:text-white text-xl transition-colors">
                                ✕
                            </button>
                        </div>

                        {/* Order ID */}
                        <div className="bg-[#0a0a0f] rounded-xl p-3 mb-4">
                            <p className="text-gray-400 text-xs">Order ID</p>
                            <p className="text-white font-mono text-xs mt-1">{selected._id}</p>
                        </div>

                        {/* Tracking Timeline */}
                        <div className="mb-6">
                            <p className="text-gray-400 text-xs uppercase tracking-wider mb-4">Order Tracking</p>
                            <div className="flex items-center justify-between relative">
                                {/* Progress line */}
                                <div className="absolute top-4 left-0 right-0 h-0.5 bg-white/10" />
                                <div
                                    className="absolute top-4 left-0 h-0.5 bg-orange-500 transition-all duration-500"
                                    style={{ width: `${(statusConfig[selected.status]?.step / 3) * 100}%` }}
                                />

                                {steps.map((step, i) => {
                                    const currentStep = statusConfig[selected.status]?.step || 0
                                    const done = i <= currentStep
                                    return (
                                        <div key={step} className="flex flex-col items-center gap-2 relative z-10">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                                done
                                                ? 'bg-orange-500 text-white'
                                                : 'bg-[#0a0a0f] border border-white/20 text-gray-500'
                                            }`}>
                                                {done ? '✓' : i + 1}
                                            </div>
                                            <span className={`text-xs ${done ? 'text-orange-500' : 'text-gray-500'}`}>
                                                {step}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Items */}
                        <div className="mb-4">
                            <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">Items</p>
                            <div className="flex flex-col gap-3">
                                {selected.items?.map((item) => (
                                    <div key={item._id} className="flex items-center gap-3 bg-[#0a0a0f] rounded-xl p-3">
                                        <div className="w-12 h-12 bg-[#13131a] rounded-lg overflow-hidden shrink-0">
                                            {item.pr_id?.images?.[0] ? (
                                                <img src={item.pr_id.images[0]} alt="" className="w-full h-full object-contain p-1" />
                                            ) : (
                                                <span className="text-2xl flex items-center justify-center h-full">🏅</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-white text-sm font-medium line-clamp-1">
                                                {item.pr_id?.pr_name || 'Product'}
                                            </p>
                                            <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="text-orange-500 text-sm font-bold shrink-0">
                                            ₹{(item.price * item.quantity)?.toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        <div className="bg-[#0a0a0f] rounded-xl p-3 mb-4">
                            <p className="text-gray-400 text-xs mb-1">📍 Delivery Address</p>
                            <p className="text-white text-xs leading-relaxed">{selected.deliveryAddress}</p>
                        </div>

                        {/* Payment Info */}
                        <div className="flex items-center justify-between bg-[#0a0a0f] rounded-xl p-3 mb-4">
                            <div>
                                <p className="text-gray-400 text-xs">Payment Method</p>
                                <p className="text-white text-sm font-semibold mt-1">
                                    {selected.paymentMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Online Payment'}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-gray-400 text-xs">Payment Status</p>
                                <p className={`text-sm font-semibold mt-1 ${
                                    selected.paymentStatus === 'paid' ? 'text-green-400' : 'text-yellow-400'
                                }`}>
                                    {selected.paymentStatus === 'paid' ? '✅ Paid' : '⏳ Pending'}
                                </p>
                            </div>
                        </div>

                        {/* Total */}
                        <div className="flex items-center justify-between border-t border-white/10 pt-4">
                            <span className="text-white font-bold">Total Amount</span>
                            <span className="text-orange-500 font-extrabold text-xl">
                                ₹{selected.totalAmount?.toLocaleString()}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-4xl mx-auto px-6 py-10">

                {/* Header */}
                <h1 className="text-3xl font-extrabold mb-8">
                    My <span className="text-orange-500">Orders</span>
                    <span className="text-gray-500 text-lg font-normal ml-3">
                        ({orders.length} orders)
                    </span>
                </h1>

                {/* Orders List */}
                <div className="flex flex-col gap-4">
                    {orders.map((order) => {
                        const config = statusConfig[order.status] || statusConfig.pending
                        return (
                            <div
                                key={order._id}
                                className="bg-[#13131a] border border-white/10 rounded-2xl p-5 hover:border-orange-500/20 transition-all">

                                {/* Top row */}
                                <div className="flex items-start justify-between gap-4 mb-4">
                                    <div>
                                        <p className="text-gray-500 text-xs font-mono">
                                            #{order._id?.slice(-8).toUpperCase()}
                                        </p>
                                        <p className="text-gray-400 text-xs mt-1">
                                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                day: 'numeric', month: 'short', year: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                    <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${config.color} ${config.bg} ${config.border}`}>
                                        {config.label}
                                    </span>
                                </div>

                                {/* Items preview */}
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="flex -space-x-2">
                                        {order.items?.slice(0, 3).map((item, i) => (
                                            <div key={i} className="w-10 h-10 bg-[#0a0a0f] border border-white/10 rounded-lg overflow-hidden">
                                                {item.pr_id?.images?.[0] ? (
                                                    <img src={item.pr_id.images[0]} alt="" className="w-full h-full object-contain p-1" />
                                                ) : (
                                                    <span className="text-lg flex items-center justify-center h-full">🏅</span>
                                                )}
                                            </div>
                                        ))}
                                        {order.items?.length > 3 && (
                                            <div className="w-10 h-10 bg-[#0a0a0f] border border-white/10 rounded-lg flex items-center justify-center">
                                                <span className="text-gray-400 text-xs">+{order.items.length - 3}</span>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-white text-sm font-medium">
                                            {order.items?.length} item{order.items?.length > 1 ? 's' : ''}
                                        </p>
                                        <p className="text-gray-400 text-xs">
                                            {order.paymentMethod === 'cod' ? '💵 COD' : '💳 Online'}
                                        </p>
                                    </div>
                                    <div className="ml-auto text-right">
                                        <p className="text-orange-500 font-extrabold text-lg">
                                            ₹{order.totalAmount?.toLocaleString()}
                                        </p>
                                    </div>
                                </div>

                                {/* Mini tracking bar */}
                                <div className="flex items-center gap-1 mb-4">
                                    {steps.map((step, i) => {
                                        const currentStep = statusConfig[order.status]?.step || 0
                                        return (
                                            <div key={step} className="flex-1 flex flex-col items-center gap-1">
                                                <div className={`w-full h-1 rounded-full transition-all ${
                                                    i <= currentStep ? 'bg-orange-500' : 'bg-white/10'
                                                }`} />
                                                <span className={`text-xs hidden md:block ${
                                                    i <= currentStep ? 'text-orange-500' : 'text-gray-600'
                                                }`}>
                                                    {step}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>

                                {/* View Details button */}
                                <button
                                    onClick={() => setSelected(order)}
                                    className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500/30 text-gray-300 hover:text-white text-sm font-medium py-2 rounded-xl transition-all">
                                    View Details →
                                </button>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}