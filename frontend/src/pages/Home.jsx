import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import ListingCard from '../components/ListingCard'
import { Search, SlidersHorizontal, MapPin, X, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

const CITIES = ['All Cities', 'Chandigarh', 'Mohali', 'Panchkula', 'Zirakpur', 'Kharar']

export default function Home() {
  const [listings, setListings]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    search: '', city: '', gender: '', min_price: '', max_price: '', wifi: '', ac: '', meals: '', sort: 'newest'
  })

  const fetchListings = useCallback(async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== '' && v !== 'All Cities'))
      const { data } = await api.get('/listings', { params })
      setListings(data.listings || [])
    } catch {
      toast.error('Failed to load listings')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetchListings() }, [fetchListings])

  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }))
  const clearFilters = () => setFilters({ search:'', city:'', gender:'', min_price:'', max_price:'', wifi:'', ac:'', meals:'', sort:'newest' })
  const activeFiltersCount = Object.entries(filters).filter(([k,v]) => v && v !== 'newest' && k !== 'search').length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-accent-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">Find Your Perfect PG</h1>
          <p className="text-primary-100 text-lg mb-8">Browse verified paying guest accommodations near your college</p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-white text-gray-900 rounded-xl px-4 py-3 shadow-lg">
              <Search size={18} className="text-gray-400 flex-shrink-0"/>
              <input
                value={filters.search}
                onChange={e => set('search', e.target.value)}
                placeholder="Search by name, area, city..."
                className="flex-1 outline-none text-sm placeholder-gray-400"
              />
              {filters.search && <button onClick={() => set('search','')}><X size={16} className="text-gray-400 hover:text-gray-600"/></button>}
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl text-sm font-medium transition-all">
              <SlidersHorizontal size={16}/>
              Filters
              {activeFiltersCount > 0 && <span className="bg-accent-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">{activeFiltersCount}</span>}
            </button>
          </div>

          {/* City pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {CITIES.map(c => (
              <button key={c}
                onClick={() => set('city', c === 'All Cities' ? '' : c)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all
                  ${(c === 'All Cities' && !filters.city) || filters.city === c
                    ? 'bg-white text-primary-700 shadow-md'
                    : 'bg-white/20 hover:bg-white/30 text-white border border-white/30'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex flex-wrap gap-4 items-end">
              {/* Gender */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Gender</label>
                <select value={filters.gender} onChange={e => set('gender', e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
                  <option value="">Any</option>
                  <option value="M">Boys Only</option>
                  <option value="F">Girls Only</option>
                  <option value="any">Co-ed</option>
                </select>
              </div>
              {/* Price */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Min Price</label>
                <input type="number" value={filters.min_price} onChange={e => set('min_price', e.target.value)}
                  placeholder="₹ Min" className="w-28 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Max Price</label>
                <input type="number" value={filters.max_price} onChange={e => set('max_price', e.target.value)}
                  placeholder="₹ Max" className="w-28 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
              </div>
              {/* Amenities */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Amenities</label>
                <div className="flex gap-2">
                  {[['wifi','WiFi'],['ac','AC'],['meals','Meals']].map(([k,l]) => (
                    <button key={k} onClick={() => set(k, filters[k] === '1' ? '' : '1')}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all
                        ${filters[k] === '1' ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              {/* Sort */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Sort By</label>
                <select value={filters.sort} onChange={e => set('sort', e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
              <button onClick={clearFilters} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-all flex items-center gap-1">
                <X size={14}/>Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Listings Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {loading ? 'Loading...' : `${listings.length} PGs Found`}
            </h2>
            {filters.city && <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={13}/>{filters.city}</p>}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                <div className="h-52 bg-gray-200"/>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"/>
                  <div className="h-3 bg-gray-200 rounded w-1/2"/>
                  <div className="h-8 bg-gray-200 rounded"/>
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🏠</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No PGs found</h3>
            <p className="text-gray-500 mb-4">Try changing your filters</p>
            <button onClick={clearFilters} className="px-5 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map(l => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </div>
    </div>
  )
}