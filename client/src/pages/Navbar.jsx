import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { Link, useNavigate } from 'react-router-dom'

function Navbar() {
  const [searchQuery,setSearchQuery] = useState('')
  const [menuOpen,setMenuOpen] = useState(false)
  const {user,logout} = useAuth()
  const {cartCount} = useCart()
  const navigate = useNavigate()

  const handleSearch = (e)=>{
    e.preventDefault();
    if(searchQuery.trim()){
      navigate(`/products?q=${searchQuery}`)
    }
  }

  const handleLogout = () =>{
    logout();
    navigate('/login')
  }

  return (
   <nav className="sticky top-0 z-50 bg-[#0a0a0f] border-b border-orange-500/20 px-6 py-4">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">

                {/* ── LOGO ── */}
                <Link to="/" className="flex items-center gap-2 shrink-0">
                    <div className="w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                       <img
                                    src='/fline_logo.png'
                                    alt="Logo"
                                    className=" rounded-full"
                                />
                    </div>
                    <span className="text-white font-bold text-xl tracking-tight">
                        Fline<span className="text-orange-500">Sports</span>
                    </span>
                </Link>

                {/* ── SEARCH BAR ── */}
                <form onSubmit={handleSearch}
                    className="flex-1 max-w-xl hidden md:flex items-center bg-[#13131a] border border-white/10 rounded-full px-4 py-2 gap-2 focus-within:border-orange-500/50 transition-all">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search for products, brands..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent text-white text-sm flex-1 outline-none placeholder-gray-500"
                    />
                </form>

                {/* ── RIGHT ICONS ── */}
                <div className="flex items-center gap-4">

                    {user?.role === 'admin' && (
    <Link to="/admin"
        className="text-orange-500 text-sm font-semibold border border-orange-500/30 hover:bg-orange-500/10 px-3 py-1 rounded-full transition-all">
        Dashboard
    </Link>
)}

                    {/* Cart */}
                    <Link to="/cart" className="relative group">
                        <div className="w-10 h-10 rounded-full bg-[#13131a] border border-white/10 flex items-center justify-center group-hover:border-orange-500/50 transition-all">
                            <svg className="w-5 h-5 text-gray-300 group-hover:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                        </div>
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {user && (
    <Link to="/orders" className="relative group">
        <div className="w-10 h-10 rounded-full bg-[#13131a] border border-white/10 flex items-center justify-center group-hover:border-orange-500/50 transition-all">
            <svg className="w-5 h-5 text-gray-300 group-hover:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
        </div>
    </Link>
)}
                    {/* User / Login */}
                    {user ? (
                        <div className="flex items-center gap-3">
                            <Link to="/profile">
                                <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm hover:bg-orange-600 transition-colors">
                                    {user.name?.charAt(0).toUpperCase()}
                                </div>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="hidden md:block text-sm text-gray-400 hover:text-orange-500 transition-colors">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login">
                            <button className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-5 py-2 rounded-full transition-all hover:scale-105 active:scale-95">
                                Login
                            </button>
                        </Link>
                    )}

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden w-10 h-10 rounded-full bg-[#13131a] border border-white/10 flex items-center justify-center">
                        <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                        </svg>
                    </button>
                </div>
            </div>

            {/* ── MOBILE SEARCH ── */}
            <form onSubmit={handleSearch}
                className="md:hidden mt-3 flex items-center bg-[#13131a] border border-white/10 rounded-full px-4 py-2 gap-2 focus-within:border-orange-500/50 transition-all">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent text-white text-sm flex-1 outline-none placeholder-gray-500"
                />
            </form>

            {/* ── MOBILE MENU ── */}
            {menuOpen && (
                <div className="md:hidden mt-3 flex flex-col gap-2 bg-[#13131a] rounded-2xl p-4 border border-white/10">
                    <Link to="/"        onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-orange-500 py-2 transition-colors">Home</Link>
                    <Link to="/products" onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-orange-500 py-2 transition-colors">Products</Link>
                    <Link to="/cart"    onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-orange-500 py-2 transition-colors">Cart</Link>
                    <Link to="/orders"  onClick={() => setMenuOpen(false)} className="text-gray-300 hover:text-orange-500 py-2 transition-colors">Orders</Link>
                    {user ? (
                        <button onClick={handleLogout} className="text-left text-red-400 hover:text-red-500 py-2 transition-colors">Logout</button>
                    ) : (
                        <Link to="/login" onClick={() => setMenuOpen(false)} className="text-orange-500 font-semibold py-2">Login</Link>
                    )}
                </div>
            )}
        </nav>
  )
}

export default Navbar
