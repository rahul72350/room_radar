import { Link } from 'react-router-dom'
import { MapPin, Wifi, Wind, UtensilsCrossed, Star, IndianRupee } from 'lucide-react'

export default function ListingCard({ listing }) {
  const { id, title, city, address, price, avg_rating, gender, photo_url, amenities } = listing

  const genderBadge = { M: { label: 'Boys Only', color: 'bg-blue-100 text-blue-700' }, F: { label: 'Girls Only', color: 'bg-pink-100 text-pink-700' }, any: { label: 'Co-ed', color: 'bg-green-100 text-green-700' } }
  const badge = genderBadge[gender] || genderBadge.any

  return (
    <Link to={`/listing/${id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1">
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gray-200">
        <img src={photo_url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600'}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600' }}
        />
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badge.color}`}>{badge.label}</span>
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
          <Star size={12} className="text-yellow-500 fill-yellow-500"/>
          <span className="text-xs font-bold text-gray-800">{avg_rating > 0 ? Number(avg_rating).toFixed(1) : 'New'}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-base leading-tight mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">{title}</h3>
        <div className="flex items-center gap-1 text-gray-500 mb-3">
          <MapPin size={13}/>
          <span className="text-xs truncate">{address}, {city}</span>
        </div>

        {/* Amenities */}
        {amenities && (
          <div className="flex items-center gap-2 mb-3">
            {amenities.wifi    && <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md"><Wifi size={11}/>WiFi</div>}
            {amenities.ac      && <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md"><Wind size={11}/>AC</div>}
            {amenities.meals   && <div className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-md"><UtensilsCrossed size={11}/>Meals</div>}
          </div>
        )}

        {/* Price */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
          <div className="flex items-baseline gap-0.5">
            <IndianRupee size={14} className="text-primary-600"/>
            <span className="text-xl font-bold text-primary-600">{Number(price).toLocaleString('en-IN')}</span>
            <span className="text-xs text-gray-400 ml-1">/month</span>
          </div>
          <span className="text-xs px-3 py-1.5 bg-primary-600 text-white rounded-full font-medium group-hover:bg-primary-700 transition-colors">View Details</span>
        </div>
      </div>
    </Link>
  )
}