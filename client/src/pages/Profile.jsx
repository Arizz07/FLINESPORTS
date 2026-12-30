// src/pages/Profile.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
    const { user, login, logout } = useAuth()
    const navigate                = useNavigate()

    const [activeTab,  setActiveTab]  = useState('profile')
    const [loading,    setLoading]    = useState(false)
    const [toast,      setToast]      = useState(null)
    const [addresses,  setAddresses]  = useState([])
    const [showAddForm, setShowAddForm] = useState(false)

    // Profile form
    const [profileForm, setProfileForm] = useState({
        name:  user?.name  || '',
        email: user?.email || '',
    })

    // Password form
    const [passwordForm, setPasswordForm] = useState({
        oldPassword:     '',
        newPassword:     '',
        confirmPassword: '',
    })

    // New address form
    const [newAddress, setNewAddress] = useState({
        fullname: '', phone: '', line1: '',
        line2: '', city: '', state: '', pincode: '', isDefault: false
    })

    useEffect(() => {
        if(!user){ navigate('/login'); return }
        fetchAddresses()
    }, [])

    const fetchAddresses = async () => {
        try {
            const res = await axios.get('/auth/address')
            setAddresses(res.data.address || [])
        } catch(err) {
            setAddresses([])
        }
    }

    const showToast = (message, type = 'success') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    // ── Update Profile ──
    const handleProfileUpdate = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const res = await axios.put('/auth/update-profile', profileForm)
            login(res.data.user, localStorage.getItem('token'))
            showToast('Profile updated! ✅', 'success')
        } catch(err) {
            showToast(err.response?.data?.message || 'Something went wrong!', 'error')
        } finally {
            setLoading(false)
        }
    }

    // ── Change Password ──
    const handlePasswordChange = async (e) => {
        e.preventDefault()
        if(passwordForm.newPassword !== passwordForm.confirmPassword){
            showToast('Passwords do not match!', 'error')
            return
        }
        if(passwordForm.newPassword.length < 6){
            showToast('Password must be at least 6 characters!', 'error')
            return
        }
        try {
            setLoading(true)
            await axios.put('/auth/change-password', {
                oldPassword: passwordForm.oldPassword,
                newPassword: passwordForm.newPassword,
            })
            showToast('Password changed! ✅', 'success')
            setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
        } catch(err) {
            showToast(err.response?.data?.message || 'Something went wrong!', 'error')
        } finally {
            setLoading(false)
        }
    }

    // ── Add Address ──
    const handleAddAddress = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const res = await axios.post('/auth/address', newAddress)
            setAddresses(res.data.address)
            setShowAddForm(false)
            setNewAddress({ fullname: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false })
            showToast('Address added! ✅', 'success')
        } catch(err) {
            showToast('Failed to add address!', 'error')
        } finally {
            setLoading(false)
        }
    }

    // ── Delete Address ──
    const handleDeleteAddress = async (addressId) => {
        try {
            await axios.delete(`/auth/address/${addressId}`)
            setAddresses(addresses.filter(a => a._id !== addressId))
            showToast('Address deleted!', 'success')
        } catch(err) {
            showToast('Failed to delete!', 'error')
        }
    }

    // ── Set Default ──
    const handleSetDefault = async (addressId) => {
        try {
            await axios.post(`/auth/set-default/${addressId}`)
            fetchAddresses()
            showToast('Default address updated! ✅', 'success')
        } catch(err) {
            showToast('Something went wrong!', 'error')
        }
    }

   const tabs = [
    {
        id: 'profile',
        label: 'Profile',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
        )
    },
    {
        id: 'password',
        label: 'Password',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
        )
    },
    ...(user?.role !== 'admin'?[{
        id: 'addresses',
        label: 'Addresses',
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        )
    }]:[]),
]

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

            <div className="max-w-4xl mx-auto px-6 py-10">

                {/* ── PROFILE HEADER ── */}
                <div className="bg-[#13131a] border border-white/10 rounded-3xl p-6 mb-6 flex items-center gap-5">
                    <div className="w-20 h-20 bg-linear-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-white font-extrabold text-3xl shrink-0">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <h1 className="text-2xl font-extrabold">{user?.name}</h1>
                        <p className="text-gray-400 text-sm mt-1">📞 {user?.phone}</p>
                        {user?.email && <p className="text-gray-400 text-sm">✉️ {user?.email}</p>}
                        <span className={`inline-block mt-2 text-xs px-3 py-1 rounded-full font-semibold ${
                            user?.role === 'admin'
                            ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30'
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                            {user?.role === 'admin' ? '👑 Admin' : '👤 Customer'}
                        </span>
                        
                    </div>
                    <button
                        onClick={() => { logout(); navigate('/login') }}
                        className="text-red-400 hover:text-red-300 border border-red-400/30 hover:border-red-400/50 hover:bg-red-400/10 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2">
                        🚪 Logout
                    </button>
                </div>

                {/* ── TABS ── */}
                <div className="flex gap-2 mb-6 bg-[#13131a] border border-white/10 rounded-2xl p-1">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                                activeTab === tab.id
                                ? 'bg-orange-500 text-white'
                                : 'text-gray-400 hover:text-white'
                            }`}>
                            {tab.icon}
                            <span className="hidden sm:block">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── PROFILE TAB ── */}
                {activeTab === 'profile' && (
                    <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                        <h2 className="font-bold text-lg mb-6">
                            Edit <span className="text-orange-500">Profile</span>
                        </h2>
                        <form onSubmit={handleProfileUpdate} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">Full Name</label>
                                <input
                                    value={profileForm.name}
                                    onChange={(e) => setProfileForm(p => ({ ...p, name: e.target.value }))}
                                    placeholder="Your name"
                                    className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">Email</label>
                                <input
                                    type="email"
                                    value={profileForm.email}
                                    onChange={(e) => setProfileForm(p => ({ ...p, email: e.target.value }))}
                                    placeholder="your@email.com"
                                    className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">Phone (Read Only)</label>
                                <input
                                    value={user?.phone}
                                    disabled
                                    className="bg-[#0a0a0f] border border-white/5 text-gray-500 rounded-xl px-4 py-3 text-sm cursor-not-allowed"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-95 mt-2">
                                {loading ? 'Saving...' : 'Save Changes'}
                            </button>
                        </form>
                    </div>
                )}

                {/* ── PASSWORD TAB ── */}
                {activeTab === 'password' && (
                    <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                        <h2 className="font-bold text-lg mb-6">
                            Change <span className="text-orange-500">Password</span>
                        </h2>
                        <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">Current Password</label>
                                <input
                                    type="password"
                                    value={passwordForm.oldPassword}
                                    onChange={(e) => setPasswordForm(p => ({ ...p, oldPassword: e.target.value }))}
                                    placeholder="Enter current password"
                                    required
                                    className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">New Password</label>
                                <input
                                    type="password"
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))}
                                    placeholder="Enter new password"
                                    required
                                    className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">Confirm New Password</label>
                                <input
                                    type="password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm(p => ({ ...p, confirmPassword: e.target.value }))}
                                    placeholder="Confirm new password"
                                    required
                                    className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-95 mt-2">
                                {loading ? 'Updating...' : 'Update Password'}
                            </button>
                        </form>
                    </div>
                )}

                {/* ── ADDRESSES TAB ── */}
                {activeTab === 'addresses' && (
                    <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-lg">
                                My <span className="text-orange-500">Addresses</span>
                            </h2>
                            {!showAddForm && (
                                <button
                                    onClick={() => setShowAddForm(true)}
                                    className="text-orange-500 text-sm border border-orange-500/30 hover:bg-orange-500/10 px-3 py-1 rounded-xl transition-all">
                                    + Add New
                                </button>
                            )}
                        </div>

                        {/* Addresses List */}
                        {!showAddForm && (
                            <div className="flex flex-col gap-3 mb-4">
                                {addresses.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        <p className="text-3xl mb-2">📍</p>
                                        <p>No addresses saved yet</p>
                                    </div>
                                ) : (
                                    addresses.map((addr) => (
                                        <div key={addr._id}
                                            className="bg-[#0a0a0f] border border-white/10 rounded-xl p-4 hover:border-orange-500/20 transition-all">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <p className="text-white font-semibold text-sm">{addr.fullname}</p>
                                                        {addr.isDefault && (
                                                            <span className="bg-orange-500/20 text-orange-500 text-xs px-2 py-0.5 rounded-full">
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-gray-400 text-xs leading-relaxed">
                                                        {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}
                                                    </p>
                                                    <p className="text-gray-500 text-xs mt-1">📞 {addr.phone}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 mt-3">
                                                {!addr.isDefault && (
                                                    <button
                                                        onClick={() => handleSetDefault(addr._id)}
                                                        className="text-xs text-gray-400 hover:text-orange-500 transition-colors">
                                                        Set as Default
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDeleteAddress(addr._id)}
                                                    className="text-xs text-gray-500 hover:text-red-400 transition-colors">
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        {/* Add Address Form */}
                        {showAddForm && (
                            <form onSubmit={handleAddAddress} className="flex flex-col gap-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[
                                        { key: 'fullname', label: 'Full Name',     placeholder: 'Full name',           span: 1 },
                                        { key: 'phone',    label: 'Phone',         placeholder: 'Phone number',        span: 1 },
                                        { key: 'line1',    label: 'Address Line 1', placeholder: 'House no, Street',   span: 2 },
                                        { key: 'line2',    label: 'Address Line 2 (Optional)', placeholder: 'Landmark', span: 2 },
                                        { key: 'city',     label: 'City',          placeholder: 'City',                span: 1 },
                                        { key: 'state',    label: 'State',         placeholder: 'State',               span: 1 },
                                        { key: 'pincode',  label: 'Pincode',       placeholder: '6 digit pincode',     span: 1 },
                                    ].map((field) => (
                                        <div key={field.key}
                                            className={`flex flex-col gap-1 ${field.span === 2 ? 'md:col-span-2' : ''}`}>
                                            <label className="text-gray-400 text-xs uppercase tracking-wider">{field.label}</label>
                                            <input
                                                value={newAddress[field.key]}
                                                onChange={(e) => setNewAddress(p => ({ ...p, [field.key]: e.target.value }))}
                                                placeholder={field.placeholder}
                                                required={field.key !== 'line2'}
                                                className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                            />
                                        </div>
                                    ))}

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

                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold px-6 py-2 rounded-xl transition-all">
                                        {loading ? 'Saving...' : 'Save Address'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddForm(false)}
                                        className="border border-white/10 hover:border-white/20 text-gray-400 hover:text-white font-semibold px-6 py-2 rounded-xl transition-all">
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}

                {/* Quick Links */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                    <button
                        onClick={() => navigate('/orders')}
                        className="bg-[#13131a] border border-white/10 hover:border-orange-500/30 rounded-2xl p-4 flex items-center gap-3 transition-all group">
                        <span className="text-2xl">📦</span>
                        <div className="text-left">
                            <p className="text-white font-semibold text-sm group-hover:text-orange-500 transition-colors">My Orders</p>
                            <p className="text-gray-500 text-xs">Track your orders</p>
                        </div>
                    </button>
                    <button
                        onClick={() => navigate('/products')}
                        className="bg-[#13131a] border border-white/10 hover:border-orange-500/30 rounded-2xl p-4 flex items-center gap-3 transition-all group">
                        <span className="text-2xl">🛍️</span>
                        <div className="text-left">
                            <p className="text-white font-semibold text-sm group-hover:text-orange-500 transition-colors">Shop Now</p>
                            <p className="text-gray-500 text-xs">Browse products</p>
                        </div>
                    </button>
                    {user?.role === 'admin' && (
  <button
    onClick={() => navigate('/admin')}
    className="bg-[#13131a] border border-orange-500/20 hover:border-orange-500/40 rounded-2xl p-4 flex items-center gap-3 transition-all group"
  >
    <span className="text-2xl">
      ⚙️
    </span>

    <div className="text-left">
      <p className="text-white font-semibold text-sm group-hover:text-orange-500 transition-colors">
        Admin Dashboard
      </p>

      <p className="text-gray-500 text-xs">
        Manage store
      </p>
    </div>
  </button>
)}
                </div>
            </div>
        </div>
    )
}