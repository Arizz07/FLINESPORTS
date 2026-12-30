import React from 'react'
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function ProductDetail() {

    const { id } = useParams()
    const { user } = useAuth()
    const { updateCartCount, cartCount } = useCart()
    const navigate = useNavigate()
    
    const [ activeImageIndex, setActiveImageIndex ] = useState(0);
    const [products, setProducts] = useState(null)
    const [reviews, setReviews] = useState([])
    const [addingCart, setAddingCart] = useState(false)
    const [loading, setLoading] = useState(true)
    const [loginBanner, setLoginBanner] = useState(false)
    const [toast, setToast] = useState(null)

    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
    const [submitReview, setSubmitReview] = useState(false)

    const images = products?.images || [];

    const nextImage = () => {
 
        setActiveImageIndex((prev) => (prev + 1) % images.length);
    }

    const prevImage = () => {
        setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }

    useEffect(() => {
        updateRecentlyViewed(id)
        fetchProduct()
        fetchReviews()
        //saveRecentlyViewed()
    }, [id])

    const fetchProduct = async () => {
        try {
            setLoading(true)
            const res = await axios.get(`/products/${id}`)
            setProducts(res.data)


        } catch (error) {
            console.log(error);

        } finally {
            setLoading(false)
        }
    }

    const fetchReviews = async () => {
        try {
            const res = await axios.get(`/reviews/${id}`)

            setReviews(res.data.reviews) || []
        } catch (error) {
            setReviews([])
        }
    }

    const updateRecentlyViewed = (id) => {
        let recent = JSON.parse(localStorage.getItem('recentlyViewed')) || []
        recent = recent.filter(i => i !== id)
        recent.unshift(id)
        recent = recent.slice(0, 8);
        localStorage.setItem(
            'recentlyViewed',
            JSON.stringify(
                recent.slice(0, 8)
            )
        );

    }

    const showToast = (message, type = 'success') => {
        console.log(message);
        console.log(type);


        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const handleAddToCart = async () => {
        if (!user) {
            setLoginBanner(true)
            return
        }
        try {

            setAddingCart(true)
            await axios.post('/cart', {
                pr_id: id,
                quantity: 1
            })

            updateCartCount(cartCount + 1)
            showToast('Added to cart! 🛒', 'success')

        } catch (error) {
            showToast('Something went wrong!', 'error')
            console.log(error);

        } finally {
            setAddingCart(false)
        }
    }

    const handleBuyNow = async () => {
        if (!user) {
            setLoginBanner(true)
            return
        }
        try {
            await axios.post('/cart/', {
                pr_id: id,
                quantity: 1
            })
            navigate('/cart')
        } catch (error) {
            showToast('Something Went Wrong', 'error')
        }
    }

    const handleReviewSubmit = async (e) => {
        e.preventDefault()
        if (!user) {
            setLoginBanner(true)
            return
        }
        try {
            setSubmitReview(true)
            await axios.post(`/reviews/${id}`, reviewForm)
            showToast('Review added! ⭐', 'success')
            setReviewForm({ rating: 5, comment: '' })
            fetchReviews()
        } catch (error) {
            showToast(error.response?.data?.message || "something went wrong", 'error')
        } finally {
            setSubmitReview(false)
        }
    }


    if (loading) return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
    )

    // ── NOT FOUND ──
    if (!products) return (
        <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white">
            <div className="text-center">
                <p className="text-5xl mb-4">😕</p>
                <p className="text-gray-400">Product not found</p>
            </div>
        </div>
    )

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white">

            {/* ── TOAST ── */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold shadow-2xl transition-all duration-300 min-w-50 ${toast.type === 'success'
                        ? 'bg-green-500 text-white'
                        : 'bg-red-500 text-white'
                    }`}>
                    <span className="text-lg">
                        {toast.type === 'success' ? '✅' : '❌'}
                    </span>
                    <span className="text-white font-semibold text-sm">
                        {toast.message}
                    </span>
                </div>
            )}

            {/* ── LOGIN BANNER ── */}
            {loginBanner && (
                <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#13131a] border border-orange-500/30 rounded-2xl px-6 py-4 flex items-center gap-4 shadow-2xl">
                    <span className="text-2xl">🔒</span>
                    <div>
                        <p className="text-white font-semibold text-sm">Please login first!</p>
                        <p className="text-gray-400 text-xs">You need an account to do this</p>
                    </div>
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all">
                        Login
                    </button>
                    <button
                        onClick={() => setLoginBanner(false)}
                        className="text-gray-400 hover:text-white text-lg transition-colors">
                        ✕
                    </button>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* ── BREADCRUMB ── */}
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-8">
                    <span onClick={() => navigate('/')}
                        className="hover:text-orange-500 cursor-pointer transition-colors">Home</span>
                    <span>/</span>
                    <span onClick={() => navigate('/products')}
                        className="hover:text-orange-500 cursor-pointer transition-colors">Products</span>
                    <span>/</span>
                    <span className="text-orange-500">{products.pr_name}</span>
                </div>

                {/* ── PRODUCT SECTION ── */}
                <div className="flex flex-col md:flex-row gap-10">


                    {/* Left — Product Image Gallery */}
                    <div className="flex-1">

                        {/* Main Image */}
                        <div className="relative bg-[#13131a] border border-white/10 rounded-3xl p-8 flex items-center justify-center h-96 hover:border-orange-500/30 transition-all">

                            {images.length > 0 ? (
                                <img
                                    src={images[activeImageIndex]}
                                    alt={products.pr_name}
                                    className="w-full h-full object-contain transition-all duration-300"
                                />
                            ) : (
                                <span className="text-8xl">
                                    {products.sports === 'Cricket' ? '🏏' :
                                        products.sports === 'Football' ? '⚽' :
                                            products.sports === 'Badminton' ? '🏸' : '🏅'}
                                </span>
                            )}

                            {/* Previous Button */}
                            {images.length > 1 && (
                                <button
                                    onClick={prevImage}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-orange-500 text-white w-10 h-10 rounded-full transition-all"
                                    aria-label="Previous image"
                                >
                                    &#10094;
                                </button>
                            )}

                            {/* Next Button */}
                            {images.length > 1 && (
                                <button
                                    onClick={nextImage}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-orange-500 text-white w-10 h-10 rounded-full transition-all"
                                    aria-label="Next image"
                                >
                                    &#10095;
                                </button>
                            )}

                            {/* Image Counter */}
                            {images.length > 1 && (
                                <span className="absolute bottom-4 right-4 bg-black/70 text-white text-xs px-3 py-1 rounded-full">
                                    {activeImageIndex + 1} / {images.length}
                                </span>
                            )}
                        </div>

                        {/* Thumbnail Images */}
                        {images.length > 1 && (
                            <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                                {images.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setActiveImageIndex(index)}
                                        className={`shrink-0 w-20 h-20 bg-[#13131a] border rounded-xl p-2 transition-all ${activeImageIndex === index
                                                ? 'border-orange-500'
                                                : 'border-white/10 hover:border-orange-500/50'
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${products.pr_name} image ${index + 1}`}
                                            className="w-full h-full object-contain"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                    </div>


                    {/* Right — Info */}
                    <div className="flex-1 flex flex-col gap-4">

                        {/* Brand + Sport */}
                        <div className="flex items-center gap-2">
                            <span className="bg-orange-500/10 border border-orange-500/30 text-orange-500 text-xs font-bold px-3 py-1 rounded-full">
                                {products.brand}
                            </span>
                            <span className="bg-white/5 border border-white/10 text-gray-400 text-xs px-3 py-1 rounded-full">
                                {products.sports}
                            </span>
                        </div>

                        {/* Name */}
                        <h1 className="text-3xl font-extrabold leading-tight">
                            {products.pr_name}
                        </h1>

                        {/* Rating */}
                        <div className="flex items-center gap-2">
                            <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <span key={star}
                                        className={star <= Math.round(products.rating || 4)
                                            ? 'text-yellow-400' : 'text-gray-600'}>
                                        ★
                                    </span>
                                ))}
                            </div>
                            <span className="text-gray-400 text-sm">
                                {products.rating || '4.0'} ({reviews.length} reviews)
                            </span>
                        </div>

                        {/* Price */}
                        <div className="flex items-center gap-3">
                            <span className="text-4xl font-extrabold text-orange-500">
                                ₹{products.price?.toLocaleString()}
                            </span>
                        </div>

                        {/* Stock */}
                        <div className="flex items-center gap-2">
                            {products.stock > 0 ? (
                                <>
                                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                                    <span className="text-green-500 text-sm font-semibold">
                                        In Stock ({products.stock} left)
                                    </span>
                                </>
                            ) : (
                                <>
                                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                                    <span className="text-red-500 text-sm font-semibold">Out of Stock</span>
                                </>
                            )}
                        </div>

                        {/* Specs */}
                        {products.specs && Object.keys(products.specs).length > 0 && (
                            <div className="bg-[#13131a] border border-white/10 rounded-2xl p-4">
                                <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">
                                    Specifications
                                </h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {Object.entries(products.specs).map(([key, value]) => (
                                        <div key={key} className="flex flex-col">
                                            <span className="text-gray-500 text-xs capitalize">{key}</span>
                                            <span className="text-white text-sm font-medium">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Buttons */}
                        <div className="flex gap-3 mt-2">
                            <button
                                onClick={handleAddToCart}
                                disabled={addingCart || products.stock === 0}
                                className="flex-1 bg-orange-500/10 hover:bg-orange-500 border border-orange-500/50 hover:border-orange-500 text-orange-500 hover:text-white font-semibold py-3 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                {addingCart ? 'Adding...' : '🛒 Add to Cart'}
                            </button>
                            <button
                                onClick={handleBuyNow}
                                disabled={products.stock === 0}
                                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-2xl transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
                                ⚡ Buy Now
                            </button>
                        </div>

                        {/* Description */}
                        <div className="mt-2">
                            <h3 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                                Description
                            </h3>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                {products.description}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── REVIEWS SECTION ── */}
                <div className="mt-16">
                    <h2 className="text-2xl font-bold mb-8">
                        Customer <span className="text-orange-500">Reviews</span>
                    </h2>

                    <div className="flex flex-col md:flex-row gap-8">

                        {/* Add Review Form */}
                        {user && (
                            <div className="md:w-80 shrink-0">
                                <div className="bg-[#13131a] border border-white/10 rounded-2xl p-6">
                                    <h3 className="font-semibold mb-4">Write a Review</h3>
                                    <form onSubmit={handleReviewSubmit} className="flex flex-col gap-3">

                                        {/* Star Rating */}
                                        <div>
                                            <label className="text-gray-400 text-sm mb-2 block">Rating</label>
                                            <div className="flex gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        type="button"
                                                        key={star}
                                                        onClick={() => setReviewForm(p => ({ ...p, rating: star }))}
                                                        className={`text-2xl transition-all hover:scale-110 ${star <= reviewForm.rating
                                                                ? 'text-yellow-400'
                                                                : 'text-gray-600'
                                                            }`}>
                                                        ★
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Comment */}
                                        <div>
                                            <label className="text-gray-400 text-sm mb-2 block">Comment</label>
                                            <textarea
                                                value={reviewForm.comment}
                                                onChange={(e) => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                                                placeholder="Share your experience..."
                                                rows={4}
                                                required
                                                className="w-full bg-[#0a0a0f] border border-white/10 text-white text-sm rounded-xl px-3 py-2 outline-none focus:border-orange-500/50 transition-all placeholder-gray-600 resize-none"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submitReview}
                                            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2 rounded-xl transition-all disabled:opacity-50">
                                            {submitReview ? 'Submitting...' : 'Submit Review'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Reviews List */}
                        <div className="flex-1 flex flex-col gap-4">
                            {reviews.length === 0 ? (
                                <div className="text-center py-10 text-gray-500">
                                    <p className="text-3xl mb-2">⭐</p>
                                    <p>No reviews yet — be the first!</p>
                                </div>
                            ) : (
                                reviews.map((review) => (
                                    <div key={review._id}
                                        className="bg-[#13131a] border border-white/10 rounded-2xl p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                                    {review.userId?.name?.charAt(0) || 'User'}
                                                </div>
                                                <span className="text-white text-sm font-semibold">
                                                    {review.userId?.name || 'User'}
                                                </span>
                                            </div>
                                            <div className="flex">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <span key={star}
                                                        className={star <= review.rating
                                                            ? 'text-yellow-400 text-sm'
                                                            : 'text-gray-600 text-sm'}>
                                                        ★
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-gray-400 text-sm">
                                            {review.comment}
                                        </p>
                                        <p className="text-gray-600 text-xs mt-2">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
