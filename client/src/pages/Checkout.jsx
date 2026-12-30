// src/pages/Checkout.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Checkout() {
    const [cart,            setCart]           = useState(null)
    const [loading,         setLoading]        = useState(true)
    const [placing,         setPlacing]        = useState(false)
    const [paymentMethod,   setPaymentMethod]  = useState('cod')
    const [toast,           setToast]          = useState(null)
    const [address,       setAddress]      = useState([])
    const [selectedAddress, setSelectedAddress] = useState(null)
    const [showAddForm,     setShowAddForm]    = useState(false)
    const [savingAddress,   setSavingAddress]  = useState(false)
    const { user }                             = useAuth()
    const { updateCartCount }                  = useCart()
    const navigate                             = useNavigate()

    const [newAddress, setNewAddress] = useState({
        fullname: user?.name || '',
        phone:    '',
        line1:    '',
        line2:    '',
        city:     '',
        state:    '',
        pincode:  '',
        isDefault: false
    })

    useEffect(() => {
        if(!user){ navigate('/login'); return }
        fetchCart()
        fetchAddresses()
        
    }, [])

    const fetchCart = async () => {
        try {
            const res = await axios.get('/cart')
            if(!res.data || res.data.items?.length === 0){
                navigate('/cart'); return
            }
            setCart(res.data)
        } catch(err) {
            navigate('/cart')
        } finally {
            setLoading(false)
        }
    }

    const fetchAddresses = async () => {
        try {
            const res = await axios.get('/auth/address')
            setAddress(res.data.address || [])
            // Auto select default address
            const defaultAddr = res.data.address?.find(a => a.isDefault)
            if(defaultAddr) setSelectedAddress(defaultAddr)
            // If no addresses → show add form directly
            if(res.data.address?.length === 0) setShowAddForm(true)
        } catch(err) {
            setShowAddForm(true)
        }
    }

    const showToast = (message, type = 'success') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const handleSaveAddress = async (e) => {
        e.preventDefault()
        try {
            setSavingAddress(true)
            const res = await axios.post('/auth/address', newAddress)
            setAddress(res.data.address)
            // Auto select newly added address
            const added = res.data.address[res.data.address.length - 1]
            setSelectedAddress(added)
            setShowAddForm(false)
            showToast('Address saved! ✅', 'success')
        } catch(err) {
            showToast('Failed to save address!', 'error')
        } finally {
            setSavingAddress(false)
        }
    }

    const handleDeleteAddress = async (addrId) => {
        try {
            await axios.delete(`/auth/address/${addrId}`)
            const updated = address.filter(a => a._id !== addrId)
            setAddress(updated)
            if(selectedAddress?._id === addrId) setSelectedAddress(null)
            showToast('Address deleted!', 'success')
            if(updated.length === 0) setShowAddForm(true)
        } catch(err) {
            showToast('Failed to delete!', 'error')
        }
    }

    const handleSetDefault = async (addrId) => {
        try {
            await axios.post(`/auth/set-default/${addrId}`)
            fetchAddresses()
            showToast('Default address updated!', 'success')
        } catch(err) {
            showToast('Something went wrong!', 'error')
        }
    }

    const buildDeliveryAddress = (addr) =>
        `${addr.fullname}, ${addr.line1}, ${addr.line2 ? addr.line2 + ', ' : ''}${addr.city}, ${addr.state} - ${addr.pincode}, Phone: ${addr.phone}`

    const subtotal       = cart?.items?.reduce((total, item) => total + Number(item.price) * Number(item.quantity), 0) || 0
    const deliveryCharge = subtotal >= 999 ? 0 : 99
    const total          = subtotal + deliveryCharge

    const handlePlaceOrder = async () => {
        if(!selectedAddress){
            showToast('Please select a delivery address!', 'error')
            return
        }
        if(paymentMethod === 'cod') handleCODOrder()
        else handleRazorpayOrder()
    }

    const handleCODOrder = async () => {
        try {
            setPlacing(true)
            const res = await axios.post('/orders/', {
                paymentMethod:   'cod',
                deliveryAddress: buildDeliveryAddress(selectedAddress)
            })
            updateCartCount(0)
            navigate('/order-success', { state: { order: res.data.order } })
        } catch(err) {
            showToast(err.response?.data?.message || 'Something went wrong!', 'error')
        } finally {
            setPlacing(false)
        }
    }

    const handleRazorpayOrder = async () => {
        try {
            setPlacing(true)
            const orderRes = await axios.post('/orders/', {
                paymentMethod:   'razorpay',
                deliveryAddress: buildDeliveryAddress(selectedAddress)
            })
            const order = orderRes.data.order
            const razorRes = await axios.post('/orders/create-order', { id: order._id })
            const razorpayOrder = razorRes.data.razorpayOrder

            const options = {
                key:         import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount:      razorpayOrder.amount,
                currency:    'INR',
                name:        'FlineSports',
                description: 'Sports Equipment Purchase',
                order_id:    razorpayOrder.id,
                handler: async (response) => {
                    try {
                        await axios.post('/orders/verify', {
                            razorpay_order_id:   response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature:  response.razorpay_signature,
                            orderId:             order._id
                        })
                        updateCartCount(0)
                        navigate('/order-success', { state: { order } })
                    } catch(err) {
                        showToast('Payment verification failed!', 'error')
                    }
                },
                prefill: { name: user?.name, contact: selectedAddress.phone },
                theme: { color: '#f97316' }
            }
            const rzp = new window.Razorpay(options)
            rzp.open()
        } catch(err) {
            showToast(err.response?.data?.message || 'Something went wrong!', 'error')
        } finally {
            setPlacing(false)
        }
    }

    if(loading) return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
    )

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white">

            {/* ── TOAST ── */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold shadow-2xl min-w-55 ${
                    toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                } text-white`}>
                    {toast.type === 'success' ? '✅' : '❌'} {toast.message}
                </div>
            )}

            <div className="max-w-7xl mx-auto px-6 py-10">
                <h1 className="text-3xl font-extrabold mb-8">
                    Check<span className="text-orange-500">out</span>
                </h1>

                <div className="flex flex-col lg:flex-row gap-8">

                    {/* ── LEFT ── */}
                    <div className="flex-1 flex flex-col gap-6">

                        {/* ── SAVED ADDRESSES ── */}
                        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="font-bold text-lg flex items-center gap-2">
                                    📍 Delivery <span className="text-orange-500">Address</span>
                                </h2>
                                {!showAddForm && (
                                    <button
                                        onClick={() => setShowAddForm(true)}
                                        className="text-orange-500 text-sm border border-orange-500/30 hover:bg-orange-500/10 px-3 py-1 rounded-xl transition-all">
                                        + Add New
                                    </button>
                                )}
                            </div>

                            {/* Saved Address Cards */}
                            {!showAddForm && address.length > 0 && (
                                <div className="flex flex-col gap-3 mb-4">
                                    {address.map((addr) => (
                                        <div
                                            key={addr._id}
                                            onClick={() => setSelectedAddress(addr)}
                                            className={`relative p-4 rounded-2xl border cursor-pointer transition-all ${
                                                selectedAddress?._id === addr._id
                                                ? 'border-orange-500/50 bg-orange-500/10'
                                                : 'border-white/10 hover:border-white/20'
                                            }`}>

                                            {/* Radio */}
                                            <div className="flex items-start gap-3">
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                                                    selectedAddress?._id === addr._id
                                                    ? 'border-orange-500'
                                                    : 'border-gray-500'
                                                }`}>
                                                    {selectedAddress?._id === addr._id && (
                                                        <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />
                                                    )}
                                                </div>

                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <p className="text-white font-semibold text-sm">
                                                            {addr.fullname}
                                                        </p>
                                                        {addr.isDefault && (
                                                            <span className="bg-orange-500/20 text-orange-500 text-xs px-2 py-0.5 rounded-full">
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-gray-400 text-xs leading-relaxed">
                                                        {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}
                                                    </p>
                                                    <p className="text-gray-500 text-xs mt-1">
                                                        📞 {addr.phone}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-3 mt-3 ml-8">
                                                {!addr.isDefault && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleSetDefault(addr._id) }}
                                                        className="text-xs text-gray-400 hover:text-orange-500 transition-colors">
                                                        Set as Default
                                                    </button>
                                                )}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteAddress(addr._id) }}
                                                    className="text-xs text-gray-500 hover:text-red-400 transition-colors">
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add New Address Form */}
                            {showAddForm && (
                                <form onSubmit={handleSaveAddress} className="flex flex-col gap-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        <div className="flex flex-col gap-1">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">Full Name</label>
                                            <input
                                                value={newAddress.fullname}
                                                onChange={(e) => setNewAddress(p => ({ ...p, fullname: e.target.value }))}
                                                placeholder="Full name"
                                                required
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">Phone</label>
                                            <input
                                                value={newAddress.phone}
                                                onChange={(e) => setNewAddress(p => ({ ...p, phone: e.target.value }))}
                                                placeholder="Phone number"
                                                required
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1 md:col-span-2">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">Address Line 1</label>
                                            <input
                                                value={newAddress.line1}
                                                onChange={(e) => setNewAddress(p => ({ ...p, line1: e.target.value }))}
                                                placeholder="House no, Street, Area"
                                                required
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1 md:col-span-2">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">Address Line 2 (Optional)</label>
                                            <input
                                                value={newAddress.line2}
                                                onChange={(e) => setNewAddress(p => ({ ...p, line2: e.target.value }))}
                                                placeholder="Landmark, Nearby area"
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">City</label>
                                            <input
                                                value={newAddress.city}
                                                onChange={(e) => setNewAddress(p => ({ ...p, city: e.target.value }))}
                                                placeholder="City"
                                                required
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">State</label>
                                            <input
                                                value={newAddress.state}
                                                onChange={(e) => setNewAddress(p => ({ ...p, state: e.target.value }))}
                                                placeholder="State"
                                                required
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-1">
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">Pincode</label>
                                            <input
                                                value={newAddress.pincode}
                                                onChange={(e) => setNewAddress(p => ({ ...p, pincode: e.target.value }))}
                                                placeholder="6 digit pincode"
                                                required
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>

                                        {/* Set as default checkbox */}
                                        <div className="flex items-center gap-2 md:col-span-2">
                                            <input
                                                type="checkbox"
                                                id="isDefault"
                                                checked={newAddress.isDefault}
                                                onChange={(e) => setNewAddress(p => ({ ...p, isDefault: e.target.checked }))}
                                                className="w-4 h-4 accent-orange-500"
                                            />
                                            <label htmlFor="isDefault" className="text-gray-400 text-sm cursor-pointer">
                                                Set as default address
                                            </label>
                                        </div>
                                    </div>

                                    {/* Form buttons */}
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={savingAddress}
                                            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2 rounded-xl transition-all disabled:opacity-50">
                                            {savingAddress ? 'Saving...' : 'Save Address'}
                                        </button>
                                        {address.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={() => setShowAddForm(false)}
                                                className="border border-white/10 hover:border-white/20 text-gray-400 hover:text-white font-semibold px-6 py-2 rounded-xl transition-all">
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            )}
                        </div>

                        {/* ── PAYMENT METHOD ── */}
                        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                            <h2 className="font-bold text-lg mb-5 flex items-center gap-2">
                                💳 Payment <span className="text-orange-500">Method</span>
                            </h2>
                            <div className="flex flex-col gap-3">
                                {/* COD */}
                                <div
                                    onClick={() => setPaymentMethod('cod')}
                                    className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                                        paymentMethod === 'cod'
                                        ? 'border-orange-500/50 bg-orange-500/10'
                                        : 'border-white/10 hover:border-white/20'
                                    }`}>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        paymentMethod === 'cod' ? 'border-orange-500' : 'border-gray-500'
                                    }`}>
                                        {paymentMethod === 'cod' && <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />}
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-sm">Cash on Delivery</p>
                                        <p className="text-gray-400 text-xs">Pay when your order arrives</p>
                                    </div>
                                    <span className="ml-auto text-2xl">💵</span>
                                </div>

                                {/* Razorpay */}
                                <div
                                    onClick={() => setPaymentMethod('razorpay')}
                                    className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                                        paymentMethod === 'razorpay'
                                        ? 'border-orange-500/50 bg-orange-500/10'
                                        : 'border-white/10 hover:border-white/20'
                                    }`}>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        paymentMethod === 'razorpay' ? 'border-orange-500' : 'border-gray-500'
                                    }`}>
                                        {paymentMethod === 'razorpay' && <div className="w-2.5 h-2.5 bg-orange-500 rounded-full" />}
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-sm">Online Payment</p>
                                        <p className="text-gray-400 text-xs">UPI · Cards · Netbanking · Wallets</p>
                                    </div>
                                    <span className="ml-auto text-2xl">💳</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT — Order Summary ── */}
                    <div className="lg:w-80 shrink-0">
                        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6 sticky top-24">
                            <h2 className="font-bold text-lg mb-5">
                                Order <span className="text-orange-500">Summary</span>
                            </h2>

                            {/* Selected Address Preview */}
                            {selectedAddress && (
                                <div className="bg-[#0a0a0f] border border-orange-500/20 rounded-xl p-3 mb-4">
                                    <p className="text-orange-500 text-xs font-semibold mb-1">📍 Delivering to</p>
                                    <p className="text-white text-xs font-medium">{selectedAddress.fullname}</p>
                                    <p className="text-gray-400 text-xs">
                                        {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                                    </p>
                                </div>
                            )}

                            {/* Items */}
                            <div className="flex flex-col gap-3 mb-4 max-h-48 overflow-y-auto">
                                {cart?.items?.map((item) => (
                                    <div key={item._id} className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-[#0a0a0f] rounded-lg overflow-hidden shrink-0">
                                            {item.pr_id?.images?.[0] ? (
                                                <img src={item.pr_id.images[0]} alt="" className="w-full h-full object-contain p-1" />
                                            ) : (
                                                <span className="text-xl flex items-center justify-center h-full">🏅</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-white text-xs font-medium line-clamp-1">{item.pr_id?.pr_name}</p>
                                            <p className="text-gray-400 text-xs">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="text-orange-500 text-xs font-bold shrink-0">
                                            ₹{(item.price * item.quantity)?.toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-white/10 pt-4 flex flex-col gap-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Subtotal</span>
                                    <span className="text-white">₹{subtotal?.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-400">Delivery</span>
                                    {deliveryCharge === 0
                                        ? <span className="text-green-500">FREE 🎉</span>
                                        : <span className="text-white">₹{deliveryCharge}</span>
                                    }
                                </div>
                                <div className="border-t border-white/10 pt-3 flex justify-between">
                                    <span className="text-white font-bold">Total</span>
                                    <span className="text-orange-500 font-extrabold text-xl">₹{total?.toLocaleString()}</span>
                                </div>
                            </div>

                            <button
                                onClick={handlePlaceOrder}
                                disabled={placing || !selectedAddress}
                                className="w-full mt-6 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 text-lg">
                                {placing ? 'Placing Order...' :
                                    paymentMethod === 'cod' ? '📦 Place Order (COD)' : '💳 Pay & Order'
                                }
                            </button>

                            {!selectedAddress && (
                                <p className="text-center text-red-400 text-xs mt-2">
                                    Please select a delivery address!
                                </p>
                            )}

                            <p className="text-center text-gray-500 text-xs mt-3">
                                🔒 Safe & Secure Checkout
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}