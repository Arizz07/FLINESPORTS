import axios from '../api/axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function Products() {
  const [products,setProducts] = useState([])
  const [categories,setCategories] = useState([])
  const [loading,setLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [filters,setFilters] = useState({
    q: searchParams.get('q') || '',
    sports: searchParams.get('sports') || '',
    category: '',
    brand:'',
    minPrice:'',
    maxPrice:'',
    sort:''
  })

  useEffect(()=>{
    fetchCategory()
  },[])

  useEffect(()=>{
    fetchProducts()
  },[filters])

  useEffect(() => {
    setFilters(prev => ({
        ...prev,
        q:      searchParams.get('q')      || '',
        sports: searchParams.get('sports') || '',
    }))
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
      if(filters.minPrice) params.append('minPrice', filters.maxPrice)
      if(filters.maxPrice) params.append('maxPrice',filters.maxPrice)
      if(filters.sort)  params.append('sort',filters.sort)

        const res = await axios.get(`/products?${params}`)
        setProducts(res.data.products)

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

  const brands = ['Nike', 'Adidas', 'Yonex', 'SS', 'SG', 'Victor', 'Li-Ning', 'Nivia']
  return (
   <div className="min-h-screen bg-[#0a0a0f] text-white">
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
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {products.map((product) => (
                                
                                  
                                    <div
                                        key={product._id}
                                        onClick={() => navigate(`/products/${product._id}`)}
                                        className="bg-[#13131a] border border-white/10 rounded-2xl p-4 cursor-pointer hover:border-orange-500/40 hover:scale-[1.02] transition-all group">

                                        {/* Image */}
                                        <div className="w-full h-40 bg-[#1c1c27] rounded-xl overflow-hidden mb-3 flex items-center justify-center">
                                            {product.images?.[0] ? (
                                                <img
                                                    src={product.images[0]}
                                                    alt={product.pr_name}
                                                    className="w-full h-full object-contain p-3"
                                                />
                                            ) : (
                                                <span className="text-5xl">
                                                    {product.sports === 'Cricket'   ? '🏏' :
                                                     product.sports === 'Football'  ? '⚽' :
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
                                        <button className="w-full mt-3 bg-orange-500/10 hover:bg-orange-500 border border-orange-500/30 hover:border-orange-500 text-orange-500 hover:text-white text-xs font-semibold py-2 rounded-xl transition-all">
                                            Add to Cart
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
  )
}
