import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Plus, Eye, Trash2, Star, IndianRupee, Home, MessageSquare, TrendingUp } from 'lucide-react'

export default function OwnerDashboard() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [stats, setStats]       = useState({ total: 0, active: 0, totalViews: 0, avgRating: 0 })

  const fetch = async () => {
    try {
      const { data } = await api.get('/listings/my')
      setListings(data.listings || [])
      const ls = data.listings || []
      setStats({
        total: ls.length,
        active: ls.filter(l => l.status === 'active').length,
        totalViews: ls.reduce((a, l) => a + (l.views || 0), 0),
        avgRating: ls.length ? (ls.reduce((a,l) => a + Number(l.avg_rating||0), 0)/ls.length).toFixed(1) : 0
      })
    } catch { toast.error('Failed to load your listings') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [])

  const deleteListing = async (id) => {
    if (!confirm('Delete this listing? This cannot be undone.')) return
    try {
      await api.delete(`/listings/${id}`)
      toast.success('Listing deleted')
      fetch()
    } catch { toast.error('Failed to delete') }
  }

  const statCards = [
    { label:'Total Listings', value: stats.total, icon: Home, color:'blue' },
    { label:'Active Listings', value: stats.active, icon: TrendingUp, color:'green' },
    { label:'Total Views', value: stats.totalViews, icon: Eye, color:'purple' },
    { label:'Avg Rating', value: stats.avgRating, icon: Star, color:'yellow' },
  ]

  const colorMap = { blue:'bg-blue-100 text-blue-600', green:'bg-green-100 text-green-600', purple:'bg-purple-100 text-purple-600', yellow:'bg-yellow-100 text-yellow-600' }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Owner Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Welcome back, {user.name.split(' ')[0]}! 👋</p>
        </div>
        <div className="flex gap-3">
          <Link to="/inbox" className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-all">
            <MessageSquare size={15}/>Inbox
          </Link>
          <Link to="/add-listing" className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all">
            <Plus size={15}/>Add Listing
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon size={18}/>
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Listings Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Your Listings</h2>
        </div>

        {loading ? (
          <div className="p-8 flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"/></div>
        ) : listings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-3">🏠</div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No listings yet</h3>
            <p className="text-gray-500 text-sm mb-4">Add your first PG listing and start getting enquiries</p>
            <Link to="/add-listing" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700">
              <Plus size={15}/>Add Your First Listing
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-left">
                  {['Title','City','Price','Rating','Status','Fraud','Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {listings.map(l => (
                  <tr key={l.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900 max-w-xs truncate">{l.title}</p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">{l.city}</td>
                    <td className="px-5 py-4">
                      <span className="flex items-center gap-0.5 text-sm font-semibold text-primary-600">
                        <IndianRupee size={12}/>{Number(l.price).toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="flex items-center gap-1 text-sm">
                        <Star size={13} className="text-yellow-400 fill-yellow-400"/>
                        {l.avg_rating > 0 ? Number(l.avg_rating).toFixed(1) : '—'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                        ${l.status==='active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium
                        ${l.fraud_status==='approved' ? 'bg-green-100 text-green-700'
                        : l.fraud_status==='flagged' ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'}`}>
                        {l.fraud_status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/listing/${l.id}`}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all">
                          <Eye size={15}/>
                        </Link>
                        <button onClick={() => deleteListing(l.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                          <Trash2 size={15}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}