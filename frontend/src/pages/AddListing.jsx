import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { Upload, X, IndianRupee } from 'lucide-react'

const AMENITY_KEYS = [['wifi','WiFi'],['ac','AC'],['meals','Meals Included'],['laundry','Laundry'],['parking','Parking'],['attached_washroom','Attached Washroom'],['geyser','Geyser']]

export default function AddListing() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title:'', description:'', price:'', deposit:'', address:'', city:'Chandigarh', gender:'any',
    wifi:false, ac:false, meals:false, laundry:false, parking:false, attached_washroom:false, geyser:false
  })
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(false)

  const set = (k,v) => setForm(f => ({...f, [k]: v}))

  const handlePhotos = (e) => {
    const files = Array.from(e.target.files)
    if (photos.length + files.length > 5) return toast.error('Max 5 photos allowed')
    setPhotos(prev => [...prev, ...files])
  }
  const removePhoto = (i) => setPhotos(prev => prev.filter((_,idx) => idx !== i))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.price || !form.address) return toast.error('Fill all required fields')
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => fd.append(k, v))
      photos.forEach(p => fd.append('photos', p))
      await api.post('/listings', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Listing created successfully! 🎉')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Add New Listing</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Basic Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title <span className="text-red-500">*</span></label>
              <input value={form.title} onChange={e => set('title', e.target.value)} required
                placeholder="e.g. Cozy PG Near Panjab University, Sector 14"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4}
                placeholder="Describe your PG — facilities, rules, nearby landmarks..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Rent <span className="text-red-500">*</span></label>
                <div className="relative">
                  <IndianRupee size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                  <input type="number" value={form.price} onChange={e => set('price', e.target.value)} required
                    placeholder="8000" className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Security Deposit</label>
                <div className="relative">
                  <IndianRupee size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                  <input type="number" value={form.deposit} onChange={e => set('deposit', e.target.value)}
                    placeholder="16000" className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address <span className="text-red-500">*</span></label>
                <input value={form.address} onChange={e => set('address', e.target.value)} required
                  placeholder="Sector 15, near DAV College"
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <select value={form.city} onChange={e => set('city', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
                  {['Chandigarh','Mohali','Panchkula','Zirakpur','Kharar'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender Preference</label>
              <div className="flex gap-3">
                {[['any','Co-ed (All)'],['M','Boys Only'],['F','Girls Only']].map(([v,l]) => (
                  <button key={v} type="button" onClick={() => set('gender', v)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all
                      ${form.gender===v ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Amenities</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {AMENITY_KEYS.map(([k,l]) => (
              <button key={k} type="button" onClick={() => set(k, !form[k])}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border-2 transition-all
                  ${form[k] ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0
                  ${form[k] ? 'bg-primary-600 border-primary-600' : 'border-gray-300'}`}>
                  {form[k] && <span className="text-white text-xs">✓</span>}
                </div>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Photos */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-base font-semibold text-gray-800 mb-4">Photos (Max 5)</h2>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-all">
            <Upload size={24} className="text-gray-400 mb-2"/>
            <span className="text-sm font-medium text-gray-600">Click to upload photos</span>
            <span className="text-xs text-gray-400 mt-1">JPG, PNG — max 5 photos</span>
            <input type="file" multiple accept="image/*" onChange={handlePhotos} className="hidden"/>
          </label>
          {photos.length > 0 && (
            <div className="flex gap-3 mt-4 flex-wrap">
              {photos.map((p, i) => (
                <div key={i} className="relative">
                  <img src={URL.createObjectURL(p)} alt="" className="w-20 h-20 object-cover rounded-xl border border-gray-200"/>
                  <button type="button" onClick={() => removePhoto(i)}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
                    <X size={12}/>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" disabled={loading}
          className="w-full py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold text-sm transition-all disabled:opacity-70 shadow-lg shadow-primary-200">
          {loading ? 'Creating listing...' : '🏠 Create Listing'}
        </button>
      </form>
    </div>
  )
}