// src/pages/Home.jsx
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import ProductDetail from './ProductDetail'

export default function Home() {
    const [loading, setLoading] = useState(true)
    const [recentlyViewed, setRecentlyViewed] = useState([])
    const [trendingProducts, setTrendingProducts] = useState([])
    const [bestSellers,setBestSellers] = useState([])
    const [categories, setCategories] = useState([])
    const [products, setProducts] = useState([])
    const navigate = useNavigate()

    useEffect(() => {
        const fetchRecentlyViewed = async () => {
            const ids = JSON.parse(localStorage.getItem('recentlyViewed')) || []
            if (ids.length === 0) return
            let requests = ids.map(id => axios.get(`/products/${id}`))

            
            let results = await Promise.allSettled(requests)
            const validProducts = results.filter(r=>r.status === 'fulfilled')
            .map(r=>r.value.data)
            setRecentlyViewed(validProducts)

        }

        const fetchData = async () => {
            try {
                const [catRes, prodRes, trendingPrds,bestRes] = await Promise.all([
                    axios.get('/category'),
                    axios.get('/products'),
                    axios.get('/products/trending'),
                    axios.get('/products/bestsellers')
                ])
                setCategories(catRes.data.category)
                setProducts(prodRes.data.products)
                setTrendingProducts(trendingPrds.data.products)
                setBestSellers(bestRes.data.products)
            }
            catch (error) {
                console.log(error)
            } finally {
                setLoading(false)
            }
        }
        fetchRecentlyViewed()
        fetchData()
    }, [])

    return (
        <div className="min-h-screen bg-linear-to-br from-[#0a0a0f] via-[#0f0a14] to-[#0a0f0a] text-white">

            {/* ── HERO SECTION ── */}
            <section className="relative w-full min-h-[90vh] flex items-center overflow-hidden">

                {/* Background Image */}
                <img
                    src='https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=1600'
                    alt="Sports Hero"
                    className="absolute inset-0 w-full h-full object-cover object-right"
                />

                {/* Left fade gradient */}
                <div className="absolute inset-0 bg-linear-to-r from-[#0a0a0f] via-[#0a0a0f]/80 to-transparent" />

                {/* Bottom fade */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-linear-to-t from-[#0a0a0f] to-transparent" />

                {/* Content */}
                <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
                    <div className="max-w-xl">

                        {/* Badge */}
                        <span className="inline-block bg-orange-500/10 border border-orange-500/30 text-orange-500 text-xs font-semibold px-4 py-1 rounded-full mb-6 tracking-widest uppercase">
                            New Season Collection
                        </span>

                        {/* Heading */}
                        <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
                            Gear Up for <br />
                            <span className="text-orange-500">Victory</span>
                        </h1>

                        {/* Description */}
                        <p className="text-gray-400 text-lg mb-8 max-w-md">
                            Discover premium sports equipment from world-leading brands. Elevate your game with gear trusted by champions.
                        </p>

                        {/* Buttons */}
                        <div className="flex gap-4 flex-wrap">
                            <button
                                onClick={() => navigate('/products')}
                                className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                Shop Now →
                            </button>
                            <button
                                onClick={() => navigate('/products')}
                                className="border border-white/20 hover:border-orange-500/50 backdrop-blur bg-white/5 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105">
                                Explore Brands
                            </button>
                        </div>

                        {/* Stats */}
                        <div className="flex gap-8 mt-12">
                            {[
                                { value: '50K+', label: 'Happy Customers' },
                                { value: '1000+', label: 'Products' },
                                { value: '25+', label: 'Top Brands' },
                            ].map((stat) => (
                                <div key={stat.label}>
                                    <div className="text-2xl font-extrabold text-white">{stat.value}</div>
                                    <div className="text-gray-500 text-sm">{stat.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right side badges */}
                <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-10">

                    {/* Free Delivery badge */}
                    <div className="bg-orange-500 text-white text-xs font-bold px-3 py-2 rounded-xl">
                        🚚 Free Delivery
                    </div>

                    {/* Discount badge */}
                    <div className="bg-[#13131a]/80 backdrop-blur border border-orange-500/30 text-white text-sm font-bold px-4 py-2 rounded-xl">
                        🔥 Up to <span className="text-orange-500">30% Off</span>
                    </div>
                </div>

                {/* Bottom sport tags */}
                <div className="absolute bottom-10 right-6 flex gap-2 z-10">
                    {['🏏', '⚽', '🏸', '🏊'].map((emoji, i) => (
                        <div key={i}
                            className="w-12 h-12 bg-[#13131a]/80 backdrop-blur border border-white/10 rounded-xl flex items-center justify-center text-2xl hover:border-orange-500/50 hover:scale-110 transition-all cursor-pointer">
                            {emoji}
                        </div>
                    ))}
                </div>

            </section>

            {recentlyViewed.length > 0 && (
                <section className="max-w-7xl mx-auto px-6 py-10">

                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold">
                            Recently <span className="text-orange-500">Viewed</span>
                        </h2>

                        <Link
                            to="/products"
                            className="text-orange-500 text-sm hover:underline"
                        >
                            View All →
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                        {recentlyViewed.map((product) => (

                            <div
                                key={product._id}
                                onClick={() =>
                                    navigate(`/products/${product._id}`)
                                }
                                className="bg-[#13131a] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-orange-500/40 hover:scale-[1.02] transition-all group"
                            >

                                <img
                                    src={product.images?.[0]}
                                    alt={product.pr_name}
                                    className="w-full h-64 rounded-2xl object-contain p-4"
                                />

                                <div className="space-y-1">

                                    <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide">
                                        {product.brand}
                                    </p>

                                    <h3 className="text-white text-sm font-semibold line-clamp-2 group-hover:text-orange-500 transition-colors">
                                        {product.pr_name}
                                    </h3>

                                    <div className="flex items-center justify-between mt-2">

                                        <span className="text-orange-500 font-bold">
                                            ₹{product.price?.toLocaleString()}
                                        </span>

                                        <span className="text-yellow-400 text-xs">
                                            ⭐ {product.rating || '4.0'}
                                        </span>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                </section>
            )}

            <section className="max-w-7xl mx-auto px-6 py-10">

    <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">
            🔥 Best <span className="text-orange-500">Sellers</span>
        </h2>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        {bestSellers.map((product) => (

            <div
                key={product._id}
                onClick={() => navigate(`/products/${product._id}`)}
                className="bg-[#13131a] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-orange-500/40 hover:scale-[1.02] transition-all group"
            >

                <img
                    src={product.images?.[0]}
                    alt={product.pr_name}
                    className="w-full h-56 object-contain rounded-xl p-2"
                />

                <div className="mt-3">

                    <p className="text-xs text-orange-500 font-semibold uppercase">
                        {product.brand}
                    </p>

                    <h3 className="text-sm font-semibold line-clamp-2 group-hover:text-orange-500 transition-colors">
                        {product.pr_name}
                    </h3>

                    <div className="flex justify-between items-center mt-2">

                        <span className="text-orange-500 font-bold">
                            ₹{product.price?.toLocaleString()}
                        </span>

                        <span className="bg-orange-500/10 text-orange-500 text-xs px-2 py-1 rounded-full">
                            Sold {product.salesCount || 0}
                        </span>

                    </div>

                </div>

            </div>

        ))}

    </div>

</section>

            {/* ── TRENDING PRODUCTS ── */}
            <section className="max-w-7xl mx-auto px-6 py-10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">
                        Trending <span className="text-orange-500">Now 🔥</span>
                    </h2>

                    <Link
                        to="/products"
                        className="text-orange-500 text-sm hover:underline"
                    >
                        View All →
                    </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {trendingProducts.map((product) => (
                        <div
                            key={product._id}
                            onClick={() => navigate(`/products/${product._id}`)}
                            className="bg-[#13131a] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-orange-500/40 hover:scale-[1.02] transition-all group"
                        >
                            <img
                                src={product.images?.[0]}
                                alt={product.pr_name}
                                className="w-full h-64 rounded-2xl object-contain p-4"
                            />

                            <div className="space-y-1">
                                <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide">
                                    {product.brand}
                                </p>

                                <h3 className="text-white text-sm font-semibold line-clamp-2 group-hover:text-orange-500 transition-colors">
                                    {product.pr_name}
                                </h3>

                                <div className="flex items-center justify-between mt-2">
                                    <span className="text-orange-500 font-bold">
                                        ₹{product.price?.toLocaleString()}
                                    </span>

                                    <span className="text-yellow-400 text-xs">
                                        ⭐ {product.rating || '4.0'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── CATEGORIES SECTION ── */}
            <section className="max-w-7xl mx-auto px-6 py-10">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold">Shop by <span className="text-orange-500">Sport</span></h2>
                    <Link to="/products" className="text-orange-500 text-sm hover:underline">View All →</Link>
                </div>

                <div className="flex p-4 gap-8  overflow-x-auto pb-2 scrollbar-hide">
                    {loading ? (
                        // Skeleton
                        [...Array(4)].map((_, i) => (
                            <div key={i} className="shrink-0 w-32 h-32 my-2 bg-[#13131a] rounded-2xl animate-pulse" />
                        ))
                    ) : (
                        categories?.map((cat) => (
                            <div
                                key={cat._id}
                                onClick={() => navigate(`/products?sports=${cat.sports}`)}
                                className="shrink-0 w-48 h-48  bg-[#13131a] border border-white/10 rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-orange-500/40 hover:scale-105 transition-all group">
                                <img
                                    src={cat.images[0]}
                                    alt={cat.name}
                                    className="w-16 h-16 object-cover rounded-xl"
                                />
                                <span className="text-sm text-gray-400 group-hover:text-orange-500 transition-colors font-medium">
                                    {cat.name}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </section>

            {/* ── FEATURED PRODUCTS ── */}
            <section className="max-w-7xl mx-auto px-6 py-10">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold">Featured <span className="text-orange-500">Products</span></h2>
                    <Link to="/products" className="text-orange-500 text-sm hover:underline">View All →</Link>
                </div>

                {loading ? (
                    // Skeleton
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="bg-[#13131a] rounded-2xl h-64 animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {products?.slice(0, 8).map((product) =>
                        (
                            <div
                                key={product._id}
                                onClick={() => navigate(`/products/${product._id}`)}
                                className="bg-[#13131a] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-orange-500/40 hover:scale-[1.02] transition-all group">

                                {/* Image placeholder */}

                                <img
                                    src={product.images[0]}
                                    alt={product.pr_name}
                                    className="w-full h-64 rounded-2xl object-contain p-4"
                                />

                                {/* Info */}
                                <div className="space-y-1">
                                    <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide">
                                        {product.brand}
                                    </p>
                                    <h3 className="text-white text-sm font-semibold line-clamp-2 group-hover:text-orange-500 transition-colors">
                                        {product.pr_name}
                                    </h3>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-orange-500 font-bold">
                                            ₹{product.price?.toLocaleString()}
                                        </span>
                                        <span className="text-yellow-400 text-xs">
                                            ⭐ {product.rating || '4.0'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* ── BANNER SECTION ── */}
            <section className="max-w-7xl mx-auto px-6 py-10">
                <div className="bg-linear-to-r from-orange-500/20 to-orange-500/5 border border-orange-500/20 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h2 className="text-3xl font-extrabold mb-2">
                            Free Delivery on Orders <span className="text-orange-500">above ₹999</span>
                        </h2>
                        <p className="text-gray-400">Shop more and save more with FlineSports!</p>
                    </div>
                    <button
                        onClick={() => navigate('/products')}
                        className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition-all hover:scale-105 shrink-0">
                        Shop Now →
                    </button>
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="border-t border-white/10 mt-10 py-8 text-center text-gray-500 text-sm">
                © 2026 FlineSports. All rights reserved. Built with ❤️ for Champions!
            </footer>

        </div>
    )
}