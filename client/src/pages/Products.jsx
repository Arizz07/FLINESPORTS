import axios from '../api/axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Products() {

    const {user} = useAuth();
  const {cartCount,updateCartCount} = useCart();

  const [addingProducts, setAddingProducts] = useState({})
  const [loginBanner,setLoginBanner] = useState(false)
  const [toast,setToast] = useState(null)
  const [products,setProducts] = useState([])
  const [page,setPage] = useState(1)
  const [totalPages,setTotalPages] = useState(1)
  const [categories,setCategories] = useState([])
  const [loading,setLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const [activeImages,setActiveImages] = useState({})
  const navigate = useNavigate()

  
  const [filters,setFilters] = useState({
    q: searchParams.get('q') || '',
    sports: searchParams.get('sports') || '',
    category: '',
    brand:'',
    minPrice:'',
    maxPrice:'',
    sort:'',
  })

  const showToast = (message,type='success') =>{
    setToast({message,type})
    setTimeout(()=>setToast(null),3000)
  }

  useEffect(()=>{
    fetchCategory()
  },[])

  useEffect(()=>{
    fetchProducts()
  },[filters,page])

  useEffect(() => {
    setFilters(prev => ({
        ...prev,
        q:      searchParams.get('q')      || '',
        sports: searchParams.get('sports') || '',
    }))
    setPage(1)
}, [searchParams])

  const fetchCategory = async() =>{
    try{
      const res = await axios.get('/category')
      setCategories(res.data.category)
    }catch(error){
      console.log(error);
      
    }
  }

  const fetchProducts = async () =>{
    setLoading(true)
    try{
      const params = new URLSearchParams()
      if(filters.q)  params.append('q',filters.q)
      if(filters.sports) params.append('sports',filters.sports)
      if(filters.brand) params.append('brand',filters.brand)
      if(filters.category) params.append('category',filters.category)
      if(filters.minPrice) params.append('minPrice', filters.minPrice)
      if(filters.maxPrice) params.append('maxPrice',filters.maxPrice)
      if(filters.sort)  params.append('sort',filters.sort)
        params.append('page',page)

        const res = await axios.get(`/products?${params}`)
        setProducts(res.data.products)
        setTotalPages(res.data.totalPages)

    }catch(error){
      console.log(error);
    }finally{
      setLoading(false)
    }
  }

  const handleFilter = ((key,value)=>{
    setFilters(prev =>({...prev,[key]:value}))
  })
  const clearFilters = ()=>{
    setFilters({
      q:'',
      sports:'',
      category: '',
      brand:'',
      minPrice:'',
      maxPrice:'',
      sort:''
    })
  }

  const handleAddToCart = async(e,product) => {
    e.stopPropagation();
    if(!user){
        setLoginBanner(true)
        return
    }
    if(product.stock <= 0) return
    try {
        setAddingProducts(prev =>({
            ...prev,
            [product._id] : true
        }))
        await axios.post(`/cart`,{
            pr_id:product._id,
            quantity:1
        })
        updateCartCount(cartCount + 1)
         showToast('Added to cart! 🛒', 'success')

    } catch (error) {
        showToast(error.response?.data?.message || `Something went wrong`, `error`)
        console.log(error);
        
    } finally{
        setAddingProducts(prev =>({
            ...prev,
            [product._id] : false
        }))
    }
  }

  const brands = ['Nike', 'Adidas', 'Yonex', 'SS', 'SG', 'Victor', 'Li-Ning', 'Nivia']
  return (
   <div className="min-h-screen bg-[#0a0a0f] text-white">
            {/* TOAST */}
{toast && (
    <div className={`fixed top-6 right-6 z-50 px-5 py-4 rounded-2xl text-sm font-semibold shadow-2xl ${
        toast.type === 'success'
            ? 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
    }`}>
        {toast.type === 'success' ? '✅' : '❌'} {toast.message}
    </div>
)}

{/* LOGIN BANNER */}
{loginBanner && (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#13131a] border border-orange-500/30 rounded-2xl px-6 py-4 flex items-center gap-4 shadow-2xl">

        <span className="text-2xl">🔒</span>

        <div>
            <p className="text-white font-semibold text-sm">
                Please login first!
            </p>
            <p className="text-gray-400 text-xs">
                You need an account to do this
            </p>
        </div>

        <button
            onClick={() => navigate('/login')}
            className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-4 py-2 rounded-xl"
        >
            Login
        </button>

        <button
            onClick={() => setLoginBanner(false)}
            className="text-gray-400 hover:text-white"
        >
            ✕
        </button>
    </div>
)}
            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* ── TOP BAR ── */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold">
                            All <span className="text-orange-500">Products</span>
                        </h1>
                        <p className="text-gray-500 text-sm mt-1">
                            {loading ? '...' : `${products.length} products found`}
                        </p>
                    </div>

                    {/* Sort */}
                    <select
                        value={filters.sort}
                        onChange={(e) => handleFilter('sort', e.target.value)}
                        className="bg-[#13131a] border border-white/10 text-white text-sm rounded-xl px-4 py-2 outline-none focus:border-orange-500/50 transition-all">
                        <option value="">Sort By</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>

                <div className="flex gap-6">

                    {/* ── LEFT SIDEBAR FILTERS ── */}
                    <div className="hidden md:flex flex-col gap-6 w-56 shrink-0">

                        {/* Clear filters */}
                        {Object.values(filters).some(v => v !== '') && (
                            <button
                                onClick={clearFilters}
                                className="text-orange-500 text-sm hover:underline text-left">
                                ✕ Clear all filters
                            </button>
                        )}

                        {/* Search */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Search</h3>
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={filters.q}
                                onChange={(e) => handleFilter('q', e.target.value)}
                                className="w-full bg-[#13131a] border border-white/10 text-white text-sm rounded-xl px-3 py-2 outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                            />
                        </div>

                        {/* Sport */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Sport</h3>
                            <div className="flex flex-col gap-2">
                                {categories?.map((cat) => (
                                    <button
                                        key={cat._id}
                                        onClick={() => handleFilter('sports', filters.sports === cat.name ? '' : cat.name)}
                                        className={`text-left text-sm px-3 py-2 rounded-xl transition-all ${
                                            filters.sports === cat.name
                                            ? 'bg-orange-500/20 border border-orange-500/50 text-orange-500'
                                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                                        }`}>
                                        {cat.name === 'Cricket'   ? '🏏' :
                                         cat.name === 'Football'  ? '⚽' :
                                         cat.name === 'Badminton' ? '🏸' :
                                         cat.name === 'Swimming'  ? '🏊' : '🏅'} {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Brand */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Brand</h3>
                            <div className="flex flex-col gap-2">
                                {brands.map((brand) => (
                                    <button
                                        key={brand}
                                        onClick={() => handleFilter('brand', filters.brand === brand ? '' : brand)}
                                        className={`text-left text-sm px-3 py-2 rounded-xl transition-all ${
                                            filters.brand === brand
                                            ? 'bg-orange-500/20 border border-orange-500/50 text-orange-500'
                                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                                        }`}>
                                        {brand}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price Range */}
                        <div>
                            <h3 className="text-sm font-semibold text-gray-300 mb-3 uppercase tracking-wider">Price Range</h3>
                            <div className="flex flex-col gap-2">
                                <input
                                    type="number"
                                    placeholder="Min ₹"
                                    value={filters.minPrice}
                                    onChange={(e) => handleFilter('minPrice', e.target.value)}
                                    className="w-full bg-[#13131a] border border-white/10 text-white text-sm rounded-xl px-3 py-2 outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                                <input
                                    type="number"
                                    placeholder="Max ₹"
                                    value={filters.maxPrice}
                                    onChange={(e) => handleFilter('maxPrice', e.target.value)}
                                    className="w-full bg-[#13131a] border border-white/10 text-white text-sm rounded-xl px-3 py-2 outline-none focus:border-orange-500/50 transition-all placeholder-gray-600"
                                />
                            </div>
                        </div>
                    </div>

                    {/* ── PRODUCTS GRID ── */}
                    <div className="flex-1">

                        {/* Active filter tags */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {Object.entries(filters).map(([key, value]) =>
                                value ? (
                                    <span key={key}
                                        className="bg-orange-500/10 border border-orange-500/30 text-orange-500 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                                        {value}
                                        <button onClick={() => handleFilter(key, '')}>✕</button>
                                    </span>
                                ) : null
                            )}
                        </div>

                        {/* Loading skeleton */}
                        {loading ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="bg-[#13131a] rounded-2xl h-64 animate-pulse" />
                                ))}
                            </div>
                        ) : products.length === 0 ? (
                            // No results
                            <div className="flex flex-col items-center justify-center h-64 gap-3">
                                <span className="text-5xl">😕</span>
                                <p className="text-gray-400">No products found</p>
                                <button onClick={clearFilters} className="text-orange-500 text-sm hover:underline">
                                    Clear filters
                                </button>
                            </div>
                        ) : (
                            // Products grid
                            <>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {products.map((product) => (
                                
                                  
                                    <div
                                        key={product._id}
                                        onClick={() => navigate(`/products/${product._id}`)}
                                        className="bg-[#13131a] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-orange-500/40 hover:scale-[1.02] transition-all group">

                                        {/* Image */}
                                       
{/* Product Image Carousel */}
<div className="relative w-full h-40 bg-[#1c1c27] rounded-xl overflow-hidden mb-3 flex items-center justify-center">

    {product.images?.length > 0 ? (
        <>
            <img
                src={product.images[activeImages[product._id] ?? 0]}
                alt={product.pr_name}
                className="w-full h-full object-contain p-3 transition-opacity duration-300"
            />

            {/* Previous Image */}
            {product.images.length > 1 && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();

                        setActiveImages(prev => ({
                            ...prev,
                            [product._id]:
                                ((prev[product._id] ?? 0) - 1 + product.images.length)
                                % product.images.length
                        }));
                    }}
                    className="absolute left-2 top-1/2 -translate-y-1/2
                    bg-black/60 hover:bg-orange-500 text-white
                    w-7 h-7 rounded-full flex items-center justify-center
                    transition-all"
                    aria-label="Previous image"
                >
                    &#10094;
                </button>
            )}

            {/* Next Image */}
            {product.images.length > 1 && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();

                        setActiveImages(prev => ({
                            ...prev,
                            [product._id]:
                                ((prev[product._id] ?? 0) + 1)
                                % product.images.length
                        }));
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2
                    bg-black/60 hover:bg-orange-500 text-white
                    w-7 h-7 rounded-full flex items-center justify-center
                    transition-all"
                    aria-label="Next image"
                >
                    &#10095;
                </button>
            )}

            {/* Image Counter */}
            {product.images.length > 1 && (
                <span className="absolute bottom-2 right-2
                bg-black/70 text-white text-[10px]
                px-2 py-1 rounded-full">
                    {(activeImages[product._id] ?? 0) + 1}
                    / {product.images.length}
                </span>
            )}
        </>
    ) : (
        <span className="text-5xl">
            {product.sports === 'Cricket' ? '🏏' :
             product.sports === 'Football' ? '⚽' :
             product.sports === 'Badminton' ? '🏸' : '🏅'}
        </span>
    )}

</div>


                                        {/* Info */}
                                        <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide mb-1">
                                            {product.brand}
                                        </p>
                                        <h3 className="text-white text-sm font-semibold line-clamp-2 group-hover:text-orange-500 transition-colors mb-2">
                                            {product.pr_name}
                                        </h3>
                                        <div className="flex items-center justify-between">
                                            <span className="text-orange-500 font-bold">
                                                ₹{product.price?.toLocaleString()}
                                            </span>
                                            <span className="text-yellow-400 text-xs">
                                                ⭐ {product.rating || '4.0'}
                                            </span>
                                        </div>

                                        {/* Add to cart button */}
                                        <button
    type="button"
    onClick={(e) => handleAddToCart(e, product)}
    disabled={
        addingProducts[product._id] ||
        product.stock === 0
    }
    className="w-full mt-3 bg-orange-500/10 hover:bg-orange-500 border border-orange-500/30 hover:border-orange-500 text-orange-500 hover:text-white text-xs font-semibold py-2 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
>
    {addingProducts[product._id]
        ? 'Adding...'
        : product.stock === 0
            ? 'Out of Stock'
            : '🛒 Add to Cart'}
</button>
                                    </div>
                                
                                ))}
                            </div>
                             {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-10">

                    <button
                        disabled={page === 1}
                        onClick={() => setPage(prev => prev - 1)}
                        className="px-4 py-2 rounded-xl bg-[#13131a] border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        ← Prev
                    </button>

                    <span className="text-sm text-gray-400">
                        Page {page} of {totalPages}
                    </span>

                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(prev => prev + 1)}
                        className="px-4 py-2 rounded-xl bg-[#13131a] border border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next →
                    </button>

                </div>
            )}
                            </>
                        )}
                    </div>
                   
                </div>
            </div>
        </div>
  )
}
