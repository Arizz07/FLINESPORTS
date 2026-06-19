// src/pages/OrderSuccess.jsx
import { useLocation, useNavigate } from 'react-router-dom'

export default function OrderSuccess() {
    const { state }  = useLocation()
    const navigate   = useNavigate()
    const order      = state?.order

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-6 text-white px-6">
            <div className="text-8xl animate-bounce">🎉</div>
            <h1 className="text-4xl font-extrabold text-center">
                Order <span className="text-orange-500">Placed!</span>
            </h1>
            <p className="text-gray-400 text-center max-w-md">
                Your order has been placed successfully!
                {order?.paymentMethod === 'cod'
                    ? ' Pay when your order arrives.'
                    : ' Payment received successfully!'}
            </p>

            {order && (
                <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6 w-full max-w-md">
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Order ID</span>
                        <span className="text-white font-mono text-xs">{order._id}</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Amount</span>
                        <span className="text-orange-500 font-bold">₹{order.totalAmount?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Payment</span>
                        <span className={`font-semibold ${
                            order.paymentMethod === 'cod' ? 'text-yellow-400' : 'text-green-400'
                        }`}>
                            {order.paymentMethod === 'cod' ? '💵 Cash on Delivery' : '💳 Online Paid'}
                        </span>
                    </div>
                </div>
            )}

            <div className="flex gap-4">
                <button
                    onClick={() => navigate('/orders')}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105">
                    View Orders →
                </button>
                <button
                    onClick={() => navigate('/products')}
                    className="border border-white/20 hover:border-orange-500/50 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105">
                    Continue Shopping
                </button>
            </div>
        </div>
    )
}