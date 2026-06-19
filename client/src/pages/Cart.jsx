// src/pages/Cart.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { use } from 'react'

export default function Cart() {

    const [cart,setCart] = useState(null)
    const [loading, setLoading] = useState(true)
    const [toast,setToast] = useState(null)
    const {user} = useAuth()
    const {updateCartCount} = useCart()
    const navigate = useNavigate()

    useEffect(()=>{
        if(!user){
            navigate('/login')
            return
        }
        fetchCart()
        },[])

        const fetchCart = async ()=>{
            try {
                setLoading(true)
                const res = await axios.get('/cart')
                console.log(res.data);
                
                setCart(res.data)

                
            } catch (error) {
                setCart(null)

            }finally{
                setLoading(false)
            }
        }

        const showToast = (message,type='success')=>{
            setToast({message,type})
            setTimeout(() => {
                setToast(null)
            }, 3000);
        }
  
        const handleQuantityUpdate = async (pr_id,quantity)=>{
            console.log("product ID",pr_id);
            
            if(quantity<1){
                return
            }
            try {
                const res = await axios.put(`/cart/update/${pr_id}`,{quantity})
                fetchCart()
            } catch (error) {
                showToast('Something went wrong','error')
            }
        }

        const handleRemove = async(pr_id)=>{
            try{
              await  axios.delete(`/cart/delete/${pr_id}`)
             fetchCart()
             updateCartCount(cart?.items?.length-1)
            }catch(err){
                showToast('Something went wrong','error')
            }
        }

       const subtotal = cart?.items?.reduce((total, item) => {
    return total + (Number(item.price) * Number(item.quantity))
}, 0) || 0
        const deliveryCharge = subtotal >= 999 ? 0 : 99;
        const total = subtotal + deliveryCharge
    // ── LOADING ──
    if(loading) return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
    )

    // ── EMPTY CART ──
    if(!cart || cart?.items?.length === 0) return (
        <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-4 text-white">
            <span className="text-7xl">🛒</span>
            <h2 className="text-2xl font-bold">Your cart is empty!</h2>
            <p className="text-gray-400">Add some products to get started</p>
            <button
                onClick={() => navigate('/products')}
                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105">
                Shop Now →
            </button>
        </div>
    )

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white">

            {/* ── TOAST ── */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold shadow-2xl min-w-[220px] ${
                    toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                } text-white`}>
                    {toast.type === 'success' ? '✅' : '❌'} {toast.message}
                </div>
            )}

            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* ── HEADER ── */}
                <h1 className="text-3xl font-extrabold mb-8">
                    My <span className="text-orange-500">Cart</span>
                    <span className="text-gray-500 text-lg font-normal ml-3">
                        ({cart?.items?.length} items)
                    </span>
                </h1>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* ── CART ITEMS ── */}
                    <div className="flex-1 flex flex-col gap-4">
                        {cart?.items?.map((item) => (
                            <div key={item._id}
                                className="bg-[#13131a] border border-white/10 rounded-2xl p-4 flex gap-4 hover:border-orange-500/20 transition-all">

                                {/* Image */}
                               <div className="w-24 h-24 bg-[#1c1c27] rounded-xl overflow-hidden shrink-0">
    {item.pr_id?.images?.[0] ? (
        <img
            src={item.pr_id.images[0]}
            alt={item.pr_id.pr_name}
            className="w-full h-full object-contain p-2"
        />
    ) : (
        <span className="text-4xl flex items-center justify-center h-full">🏅</span>
    )}
</div>


                                {/* Info */}
                                <div className="flex-1 flex flex-col justify-between">
    <div>
        <p className="text-xs text-orange-500 font-semibold uppercase">
            {item.pr_id?.brand}
        </p>
        <p className="text-white font-semibold text-sm">
            {item.pr_id?.pr_name}  
        </p>
        <p className="text-orange-500 font-bold text-lg">
            ₹{item.price?.toLocaleString()}
        </p>
    </div>

                                    {/* Quantity Controls */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3 bg-[#0a0a0f] border border-white/10 rounded-xl px-3 py-1">
                                            <button
                                                onClick={() => handleQuantityUpdate(item.pr_id._id, item.quantity - 1)}
                                                className="text-gray-400 hover:text-orange-500 font-bold text-lg transition-colors w-6 h-6 flex items-center justify-center">
                                                −
                                            </button>
                                            <span className="text-white font-semibold w-6 text-center">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => handleQuantityUpdate(item.pr_id._id, item.quantity + 1)}
                                                className="text-gray-400 hover:text-orange-500 font-bold text-lg transition-colors w-6 h-6 flex items-center justify-center">
                                                +
                                            </button>
                                        </div>

                                        {/* Item Total */}
                                        <p className="text-gray-400 text-sm">
                                            Total: <span className="text-white font-bold">
                                                ₹{(item.price * item.quantity)?.toLocaleString()}
                                            </span>
                                        </p>

                                        {/* Remove */}
                                        <button
                                            onClick={() => handleRemove(item.pr_id._id)}
                                            className="text-gray-500 hover:text-red-400 transition-colors text-sm flex items-center gap-1">
                                            🗑️ Remove
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── ORDER SUMMARY ── */}
                    <div className="lg:w-80 shrink-0">
                        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6 sticky top-24">
                            <h2 className="text-lg font-bold mb-6">
                                Order <span className="text-orange-500">Summary</span>
                            </h2>

                            {/* Price breakdown */}
                            <div className="flex flex-col gap-3 mb-6">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">
                                        Subtotal ({cart?.items?.length} items)
                                    </span>
                                    <span className="text-white font-medium">
                                        ₹{subtotal?.toLocaleString()}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Delivery</span>
                                    {deliveryCharge === 0 ? (
                                        <span className="text-green-500 font-medium">FREE 🎉</span>
                                    ) : (
                                        <span className="text-white font-medium">₹{deliveryCharge}</span>
                                    )}
                                </div>

                                {/* Free delivery hint */}
                                {deliveryCharge > 0 && (
                                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 text-xs text-orange-400">
                                        Add ₹{(999 - subtotal)?.toLocaleString()} more for FREE delivery! 🚚
                                    </div>
                                )}

                                <div className="border-t border-white/10 pt-3 flex justify-between">
                                    <span className="text-white font-bold">Total</span>
                                    <span className="text-orange-500 font-extrabold text-xl">
                                        ₹{total?.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Checkout Button */}
                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 text-lg">
                                Proceed to Checkout →
                            </button>

                            {/* Continue shopping */}
                            <button
                                onClick={() => navigate('/products')}
                                className="w-full mt-3 text-gray-400 hover:text-white text-sm transition-colors py-2">
                                ← Continue Shopping
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}