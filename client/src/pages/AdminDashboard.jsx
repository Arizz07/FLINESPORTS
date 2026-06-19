import React, { useEffect, useState } from 'react'
import axios from '../api/axios'

function AdminDashboard() {
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalUsers: 0,
        totalProducts: 0,
        totalRevenue: 0
    })

    const [orders, setOrders] = useState([])
    const [users, setUsers] = useState([])
    const [products, setProducts] = useState([])

    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('overview')
    const [toast, setToast] = useState(null)
    const [showAddProduct, setShowAddProduct] = useState(false)
    const [editProduct, setEditProduct] = useState(null)

    const [productForm, setProductForm] = useState({
        pr_name: '', brand: '', price: '', stock: '', sports: '',
        description: '', category: '', specs: {}
    })
    const [productImages, setProductImages] = useState([])

    useEffect(() => {
        fetchAll()
    }, [])

    const showToast = (type = 'success',message) => {
        setToast({ type,message })
        setTimeout(() => setToast(null), 3000)
    }

    const fetchAll = async () => {
        try {
            setLoading(true)
            const [orderRes, productRes, usersRes] = await Promise.all([
                axios.get('/orders'),
                axios.get('/products'),
                axios.get('/auth/admin/users')
            ])
            let allOrders = orderRes.data.orders || [];
            let allProducts = productRes.data.products || [];
            console.log("products", allProducts);

            let allUsers = usersRes.data.users || [];


            setOrders(allOrders)
            setProducts(allProducts)
            setUsers(allUsers)

            const revenue = allOrders.reduce((sum, a) => sum + (a.totalAmount || 0), 0)
            setStats({
                totalOrders: allOrders.length,
                totalRevenue: revenue,
                totalUsers: allUsers.length,
                totalProducts: allProducts.length
            })
        } catch (err) {
            showToast('error', "Something went wrong")
        } finally {
            setLoading(false)
        }

    }

    const handleStatusChange = async (orderId, status) => {
        try {
            await axios.put(`/orders/${orderId}`, { status })
            showToast('success', 'Order status updated')
            fetchAll()
        } catch (err) {
            showToast('error', "Something went wrong")
        }
    }

    const handleDeleteProduct = async (productId) => {
        try {
            if (!confirm("Are you sure you want to delete this product?")) return;
            await axios.delete(`/products/${productId}`)
            showToast('success', 'Product deleted succesfully')
            fetchAll()
        } catch (err) {
            showToast('error', "Failed to Delete Product")
        }

    }

    const handleProductSubmit = async (e) => {
        e.preventDefault()
        try {
            const formData = new FormData();
            formData.append("pr_name", productForm.pr_name)
            formData.append('brand', productForm.brand);
            formData.append('stock', productForm.stock);
            formData.append('sports', productForm.sports);
            formData.append('price', productForm.price);
            formData.append('description', productForm.description);
            formData.append('category', productForm.category);
            formData.append('specs', JSON.stringify(productForm.specs))
            productImages.forEach(image => formData.append('images', image))


            if (editProduct) {
               const res =  await axios.put(`/products/${editProduct._id}`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                })
                console.log(res.data.updatedProduct);
                
                showToast('success', 'Product Updated successfully')
            } else {
                console.log("form",formData);
                
                await axios.post('/products', formData, {
                    headers: { "Content-Type": "multipart/form-data" }
                })
                showToast('success', 'Product Added successfully')
            }
            setEditProduct(null)
            setShowAddProduct(false)
            setProductForm({
                pr_name: '', brand: '', price: '', stock: '', sports: '',
                description: '', category: '', specs: {}
            })
            setProductImages([])
            fetchAll()
        } catch (err) {
            showToast('error', "Failed to save product")
        }
    }

    const openEditProduct = (product) => {
        setEditProduct(product)
        setProductForm({
            pr_name: product.pr_name,
            brand: product.brand,
            sports: product.sports,
            price: product.price,
            stock: product.stock,
            description: product.description,
            category: product.category,
            specs: product.specs || {}
        })
        setProductImages([])
        setShowAddProduct(true)
    }

    const statusConfig = {
        pending: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30', label: 'Pending', step: 0 },
        confirmed: { color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30', label: 'Confirmed', step: 1 },
        shipped: { color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/30', label: 'Shipped', step: 2 },
        delivered: { color: 'text-green-400', bg: 'bg-green-400/10', border: 'border-green-400/30', label: 'Delivered', step: 3 },
    }


    const tabs = [
        {
            id: 'overview', label: 'Overview', icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        },
        {
            id: 'orders', label: 'Orders', icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
            )
        },
        {
            id: 'products', label: 'Products', icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
            )
        },
        {
            id: 'users', label: 'Users', icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            )
        },
    ]

    if (loading) return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
    )

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white">

            {/* ── TOAST ── */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold shadow-2xl min-w-55 ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                    } text-white`}>
                    {toast.type === 'success' ? '✅' : '❌'} {toast.message}
                </div>
            )}

            {/* ── ADD/EDIT PRODUCT MODAL ── */}
            {showAddProduct && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4">
                    <div className="bg-[#13131a] border border-white/10 rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-lg">
                                {editProduct ? 'Edit' : 'Add'} <span className="text-orange-500">Product</span>
                            </h2>
                            <button onClick={() => { setShowAddProduct(false); setEditProduct(null) }}
                                className="text-gray-400 hover:text-white text-xl">✕</button>
                        </div>

                        <form onSubmit={handleProductSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { key: 'pr_name', label: 'Product Name', placeholder: 'SS Ton Cricket Bat', span: 2 },
                                { key: 'sports', label: 'Sport', placeholder: 'Cricket', span: 1 },
                                { key: 'category', label: 'Category', placeholder: 'Bat', span: 1 },
                                { key: 'brand', label: 'Brand', placeholder: 'SS', span: 1 },
                                { key: 'price', label: 'Price (₹)', placeholder: '2999', span: 1 },
                                { key: 'stock', label: 'Stock', placeholder: '10', span: 1 },
                                { key: 'description', label: 'Description', placeholder: 'Product description...', span: 2 },
                            ].map((field) => (
                                <div key={field.key}
                                    className={`flex flex-col gap-1 ${field.span === 2 ? 'md:col-span-2' : ''}`}>
                                    <label className="text-gray-400 text-xs uppercase tracking-wider">{field.label}</label>
                                    <input
                                        value={productForm[field.key]}
                                        onChange={(e) => setProductForm(p => ({ ...p, [field.key]: e.target.value }))}
                                        placeholder={field.placeholder}
                                        required
                                        className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                    />
                                </div>
                            ))}

                            <div className="flex flex-col gap-2 md:col-span-2">
                                <label className="text-gray-400 text-xs uppercase tracking-wider">
                                    Product Images
                                </label>

                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={(e) =>
                                        setProductImages(
                                            [...e.target.files]
                                        )
                                    }
                                    className="bg-[#0a0a0f] border border-white/10 text-white rounded-xl px-4 py-3 text-sm"
                                />
                            </div>
{productImages.length > 0 && (
  <div className="flex gap-3 flex-wrap mt-3">

    {productImages.map((img, index) => (

      <div
        key={index}
        className="relative"
      >

        <img
          src={URL.createObjectURL(img)}
          alt=""
          className="w-24 h-24 rounded-xl object-cover border border-white/10"
        />

        <button
          type="button"
          onClick={() =>
            setProductImages(prev =>
              prev.filter(
                (_, i) => i !== index
              )
            )
          }
          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center"
        >
          ✕
        </button>

      </div>
    ))}
  </div>
)}


                            <div className="md:col-span-2 flex gap-3">
                                <button type="submit"
                                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-xl transition-all">
                                    {editProduct ? 'Update Product' : 'Add Product'}
                                </button>
                                <button type="button"
                                    onClick={() => { setShowAddProduct(false); setEditProduct(null) }}
                                    className="border border-white/10 text-gray-400 hover:text-white px-6 py-3 rounded-xl transition-all">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold">
                            Admin <span className="text-orange-500">Dashboard</span>
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">Manage your FlineSports store</p>
                    </div>
                </div>

                {/* ── TABS ── */}
                <div className="flex gap-2 mb-8 bg-[#13131a] border border-white/10 rounded-2xl p-1">
                    {tabs.map((tab) => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${activeTab === tab.id
                                    ? 'bg-orange-500 text-white'
                                    : 'text-gray-400 hover:text-white'
                                }`}>
                            {tab.icon}
                            <span className="hidden sm:block">{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* ── OVERVIEW TAB ── */}
                {activeTab === 'overview' && (
                    <div className="flex flex-col gap-6">

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: 'from-blue-500/20 to-blue-500/5', border: 'border-blue-500/20' },
                                { label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString()}`, icon: '💰', color: 'from-green-500/20 to-green-500/5', border: 'border-green-500/20' },
                                { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'from-purple-500/20 to-purple-500/5', border: 'border-purple-500/20' },
                                { label: 'Total Products', value: stats.totalProducts, icon: '🏅', color: 'from-orange-500/20 to-orange-500/5', border: 'border-orange-500/20' },
                            ].map((stat) => (
                                <div key={stat.label}
                                    className={`bg-linear-to-br ${stat.color} border ${stat.border} rounded-2xl p-5`}>
                                    <p className="text-3xl mb-3">{stat.icon}</p>
                                    <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                                    <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Recent Orders */}
                        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                            <h2 className="font-bold text-lg mb-4">
                                Recent <span className="text-orange-500">Orders</span>
                            </h2>
                            <div className="flex flex-col gap-3">
                                {orders.slice(0, 5).map((order) => {
                                    const config = statusConfig[order.status] || statusConfig.pending
                                    return (
                                        <div key={order._id}
                                            className="flex items-center justify-between bg-[#0a0a0f] rounded-xl p-3">
                                            <div>
                                                <p className="text-white text-sm font-mono">#{order._id?.slice(-8).toUpperCase()}</p>
                                                <p className="text-gray-500 text-xs">{order.items?.length} items</p>
                                            </div>
                                            <p className="text-orange-500 font-bold">₹{order.totalAmount?.toLocaleString()}</p>
                                            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${config.color} ${config.bg}`}>
                                                {config.label}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── ORDERS TAB ── */}
                {activeTab === 'orders' && (
                    <div className="flex flex-col gap-4">
                        <h2 className="font-bold text-lg">
                            All <span className="text-orange-500">Orders</span>
                            <span className="text-gray-500 text-sm font-normal ml-2">({orders.length})</span>
                        </h2>
                        {orders.map((order) => {
                            const config = statusConfig[order.status] || statusConfig.pending
                            return (
                                <div key={order._id}
                                    className="bg-[#13131a] border border-white/10 rounded-2xl p-5">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <p className="text-white font-mono text-sm">#{order._id?.slice(-8).toUpperCase()}</p>
                                            <p className="text-gray-400 text-xs mt-1">
                                                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                                                    day: 'numeric', month: 'short', year: 'numeric'
                                                })}
                                            </p>
                                            <p className="text-gray-500 text-xs">{order.items?.length} items · {order.paymentMethod?.toUpperCase()}</p>
                                            <p className="text-gray-500 text-xs mt-1 line-clamp-1">📍 {order.deliveryAddress}</p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <p className="text-orange-500 font-bold text-lg">
                                                ₹{order.totalAmount?.toLocaleString()}
                                            </p>

                                            {/* Status dropdown */}
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                className={`text-xs font-semibold px-3 py-2 rounded-xl border outline-none cursor-pointer transition-all ${config.color} ${config.bg} border-white/10 bg-transparent`}>
                                                <option value="pending">Pending</option>
                                                <option value="confirmed">Confirmed</option>
                                                <option value="shipped">Shipped</option>
                                                <option value="delivered">Delivered</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* ── PRODUCTS TAB ── */}
                {activeTab === 'products' && (
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <h2 className="font-bold text-lg">
                                All <span className="text-orange-500">Products</span>
                                <span className="text-gray-500 text-sm font-normal ml-2">({products.length})</span>
                            </h2>
                            <button
                                onClick={() => { setShowAddProduct(true); setEditProduct(null) }}
                                className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-all hover:scale-105">
                                + Add Product
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {products.map((product) => (
                                <div key={product._id}
                                    className="bg-[#13131a] border border-white/10 rounded-2xl p-4 hover:border-orange-500/20 transition-all">

                                    {/* Image */}
                                    <div className="w-full h-32 bg-[#0a0a0f] rounded-xl overflow-hidden mb-3 flex items-center justify-center">
                                        {product.images?.[0] ? (
                                            <img src={product.images[0]} alt="" className="w-full h-full object-contain p-2" />
                                        ) : (
                                            <span className="text-4xl">🏅</span>
                                        )}
                                    </div>

                                    <p className="text-xs text-orange-500 font-semibold uppercase mb-1">{product.brand}</p>
                                    <p className="text-white text-sm font-semibold line-clamp-2 mb-2">{product.pr_name}</p>

                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-orange-500 font-bold">₹{product.price?.toLocaleString()}</span>
                                        <span className={`text-xs px-2 py-1 rounded-full ${product.stock > 0
                                                ? 'bg-green-500/10 text-green-400'
                                                : 'bg-red-500/10 text-red-400'
                                            }`}>
                                            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                                        </span>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEditProduct(product)}
                                            className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-xs font-medium py-2 rounded-xl transition-all">
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteProduct(product._id)}
                                            className="flex-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-xs font-medium py-2 rounded-xl transition-all">
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── USERS TAB ── */}
                {activeTab === 'users' && (
                    <div className="flex flex-col gap-4">
                        <h2 className="font-bold text-lg">
                            All <span className="text-orange-500">Users</span>
                            <span className="text-gray-500 text-sm font-normal ml-2">({users.length})</span>
                        </h2>

                        <div className="flex flex-col gap-3">
                            {users.map((user) => (
                                <div key={user._id}
                                    className="bg-[#13131a] border border-white/10 rounded-2xl p-4 flex items-center gap-4 hover:border-orange-500/20 transition-all">

                                    {/* Avatar */}
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 ${user.role === 'admin'
                                            ? 'bg-orange-500'
                                            : 'bg-linear-to-br from-blue-500 to-purple-500'
                                        }`}>
                                        {user.name?.charAt(0).toUpperCase()}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="text-white font-semibold text-sm">{user.name}</p>
                                            {user.role === 'admin' && (
                                                <span className="bg-orange-500/20 text-orange-500 text-xs px-2 py-0.5 rounded-full">
                                                    Admin
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-gray-400 text-xs">📞 {user.phone}</p>
                                        {user.email && <p className="text-gray-400 text-xs">✉️ {user.email}</p>}
                                    </div>

                                    <p className="text-gray-500 text-xs">
                                        {new Date(user.createdAt).toLocaleDateString('en-IN')}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default AdminDashboard
