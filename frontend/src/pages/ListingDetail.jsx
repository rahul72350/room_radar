import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { MapPin, Star, IndianRupee, Wifi, Wind, UtensilsCrossed, WashingMachine, Car, Droplets, Flame, Phone, MessageSquare, ChevronLeft, ChevronRight, User } from 'lucide-react'

export default function ListingDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [listing, setListing] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [photoIdx, setPhotoIdx] = useState(0)
  const [reviewForm, setReviewForm] = useState({ rating: 5, body: '' })
  const [submitting, setSubmitting] = useState(false)
  const [msgBody, setMsgBody] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get(`/listings/${id}`),
      api.get(`/reviews/${id}`)
    ]).then(([lr, rr]) => {
      setListing(lr.data.listing)
      setReviews(rr.data.reviews || [])
    }).catch(() => toast.error('Failed to load listing'))
    .finally(() => setLoading(false))
  }, [id])

  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) return navigate('/login')
    setSubmitting(true)
    try {
      await api.post('/reviews', { listing_id: id, ...reviewForm })
      toast.success('Review submitted!')
      const { data } = await api.get(`/reviews/${id}`)
      setReviews(data.reviews)
      setReviewForm({ rating: 5, body: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review')
    } finally { setSubmitting(false) }
  }

  const sendMessage = async () => {
    if (!user) return navigate('/login')
    if (!msgBody.trim()) return toast.error('Type a message first')
    setSending(true)
    try {
      await api.post('/messages', { receiver_id: listing.owner_id, listing_id: id, body: msgBody })
      toast.success('Message sent to owner!')
      setMsgBody('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message')
    } finally { setSending(false) }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full"/></div>
  if (!listing) return <div className="min-h-screen flex items-center justify-center text-gray-500">Listing not found</div>

  const photos = listing.photos?.length > 0 ? listing.photos : ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800']
  const amenityList = [
    ['wifi','WiFi', Wifi],['ac','AC', Wind],['meals','Meals Included', UtensilsCrossed],
    ['laundry','Laundry', WashingMachine],['parking','Parking', Car],
    ['attached_washroom','Attached Washroom', Droplets],['geyser','Geyser', Flame]
  ]

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Back */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors">
          <ChevronLeft size={16}/>Back to listings
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-5">
            {/* Photo Carousel */}
            <div className="relative bg-gray-200 rounded-2xl overflow-hidden h-80 shadow-sm">
              <img src={photos[photoIdx]} alt="listing" className="w-full h-full object-cover"
                onError={e => { e.target.src='https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800' }}/>
              {photos.length > 1 && <>
                <button onClick={() => setPhotoIdx(i => (i-1+photos.length)%photos.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-white transition-all">
                  <ChevronLeft size={18}/>
                </button>
                <button onClick={() => setPhotoIdx(i => (i+1)%photos.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-white transition-all">
                  <ChevronRight size={18}/>
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {photos.map((_,i) => <div key={i} className={`w-2 h-2 rounded-full transition-all ${i===photoIdx?'bg-white':'bg-white/50'}`}/>)}
                </div>
              </>}
            </div>

            {/* Title & Info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between gap-4 mb-3">
                <h1 className="text-2xl font-bold text-gray-900">{listing.title}</h1>
                <div className="flex items-center gap-1 bg-yellow-50 border border-yellow-100 px-3 py-1.5 rounded-full flex-shrink-0">
                  <Star size={14} className="text-yellow-500 fill-yellow-500"/>
                  <span className="text-sm font-bold text-yellow-700">{listing.avg_rating > 0 ? Number(listing.avg_rating).toFixed(1) : 'New'}</span>
                  <span className="text-xs text-yellow-500">({reviews.length})</span>
                </div>
              </div>
              <p className="flex items-center gap-1.5 text-gray-500 text-sm mb-4"><MapPin size={15}/>{listing.address}, {listing.city}</p>
              <p className="text-gray-600 text-sm leading-relaxed">{listing.description}</p>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {amenityList.map(([key, label, Icon]) => (
                  <div key={key} className={`flex items-center gap-2.5 p-3 rounded-xl text-sm font-medium border
                    ${listing.amenities?.[key] ? 'bg-green-50 border-green-100 text-green-700' : 'bg-gray-50 border-gray-100 text-gray-400 opacity-50'}`}>
                    <Icon size={16}/>{label}
                    {listing.amenities?.[key] && <span className="ml-auto text-green-500 text-xs">✓</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Reviews ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map(r => (
                    <div key={r.id} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                        <User size={18} className="text-primary-600"/>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-semibold text-gray-900">{r.reviewer_name}</span>
                          <div className="flex">
                            {[...Array(5)].map((_,i) => <Star key={i} size={12} className={i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}/>)}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">{r.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Write Review (students only) */}
              {user?.role === 'student' && (
                <form onSubmit={submitReview} className="mt-5 pt-5 border-t border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-800 mb-3">Write a Review</h3>
                  <div className="flex gap-1 mb-3">
                    {[1,2,3,4,5].map(n => (
                      <button key={n} type="button" onClick={() => setReviewForm(f => ({...f, rating: n}))}
                        className="transition-transform hover:scale-110">
                        <Star size={24} className={n <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 fill-gray-300'}/>
                      </button>
                    ))}
                  </div>
                  <textarea value={reviewForm.body} onChange={e => setReviewForm(f => ({...f, body: e.target.value}))}
                    placeholder="Share your experience..." rows={3}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none mb-3"/>
                  <button type="submit" disabled={submitting}
                    className="px-5 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all disabled:opacity-70">
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* RIGHT — Sticky Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-4">
              {/* Price Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-baseline gap-1 mb-1">
                  <IndianRupee size={20} className="text-primary-600"/>
                  <span className="text-3xl font-extrabold text-primary-600">{Number(listing.price).toLocaleString('en-IN')}</span>
                  <span className="text-gray-400 text-sm">/month</span>
                </div>
                {listing.deposit > 0 && (
                  <p className="text-xs text-gray-500 mb-4">Deposit: ₹{Number(listing.deposit).toLocaleString('en-IN')}</p>
                )}
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <span className="font-medium">Owner:</span>
                  <span>{listing.owner_name}</span>
                </div>
                {listing.owner_phone && (
                  <a href={`tel:${listing.owner_phone}`}
                    className="flex items-center gap-2 text-sm text-primary-600 hover:underline mb-4">
                    <Phone size={14}/>{listing.owner_phone}
                  </a>
                )}

                {/* Message Box */}
                {user && user.role === 'student' && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <label className="block text-xs font-medium text-gray-600 mb-2">Send a message to owner</label>
                    <textarea value={msgBody} onChange={e => setMsgBody(e.target.value)}
                      placeholder="Hi, is this PG available?" rows={3}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none mb-2"/>
                    <button onClick={sendMessage} disabled={sending}
                      className="w-full py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all flex items-center justify-center gap-2 disabled:opacity-70">
                      <MessageSquare size={15}/>
                      {sending ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                )}
                {!user && (
                  <button onClick={() => navigate('/login')}
                    className="w-full mt-4 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-all">
                    Login to Contact Owner
                  </button>
                )}
              </div>

              {/* Gender Badge */}
              <div className={`rounded-2xl p-4 text-center text-sm font-semibold
                ${listing.gender==='M' ? 'bg-blue-50 text-blue-700 border border-blue-100'
                : listing.gender==='F' ? 'bg-pink-50 text-pink-700 border border-pink-100'
                : 'bg-green-50 text-green-700 border border-green-100'}`}>
                {listing.gender==='M' ? '👦 Boys Only PG' : listing.gender==='F' ? '👧 Girls Only PG' : '🏠 Co-ed PG (Boys & Girls)'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}