import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, MapPin, TrendingUp, DollarSign, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTrips, getPopularCities, getBudget } from '../api';
import { TripCardSkeleton, CityCardSkeleton, StatCardSkeleton } from '../components/Skeletons';
import AppLayout from '../components/AppLayout';
import { format, isAfter, isBefore, parseISO } from 'date-fns';

function CostBadge({ index }) {
  const labels = { 1: '$', 2: '$$', 3: '$$$', 4: '$$$$', 5: '$$$$$' };
  return <span className="badge-sand">{labels[index] || '$$$'}</span>;
}

function StarRating({ score }) {
  return (
    <div className="flex items-center gap-1">
      <Star size={12} className="text-sand-400 fill-sand-400" />
      <span className="text-xs text-sand-500">{score}</span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingCities, setLoadingCities] = useState(true);

  useEffect(() => {
    getTrips().then(r => { setTrips(r.data); setLoadingTrips(false); }).catch(() => setLoadingTrips(false));
    getPopularCities().then(r => { setCities(r.data); setLoadingCities(false); }).catch(() => setLoadingCities(false));
  }, []);

  const activeTrips = trips.filter(t => t.end_date && isAfter(parseISO(t.end_date), new Date()));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <p className="font-body text-terracotta-500 font-semibold mb-1">{greeting} ✈️</p>
          <h1 className="page-title">{user?.name?.split(' ')[0]}'s Travel Hub</h1>
          <p className="font-body text-sand-500 mt-2">Where will you explore next?</p>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {loadingTrips ? (
            [1,2,3,4].map(i => <StatCardSkeleton key={i} />)
          ) : (
            [
              { label: 'Total Trips', value: trips.length, icon: MapPin, color: 'text-terracotta-500', bg: 'bg-terracotta-50' },
              { label: 'Active Trips', value: activeTrips.length, icon: TrendingUp, color: 'text-forest-600', bg: 'bg-forest-50' },
              { label: 'Cities Visited', value: trips.reduce((a, t) => a + (t.stop_count || 0), 0), icon: MapPin, color: 'text-sand-600', bg: 'bg-sand-50' },
              { label: 'Adventures', value: trips.length * 3, icon: Star, color: 'text-purple-500', bg: 'bg-purple-50' },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="card p-5">
                <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
                  <Icon size={18} className={color} />
                </div>
                <p className="font-display text-2xl font-bold text-charcoal">{value}</p>
                <p className="font-body text-sm text-sand-500 mt-0.5">{label}</p>
              </div>
            ))
          )}
        </div>

        {/* CTA */}
        <div className="relative overflow-hidden rounded-3xl mb-8 hero-gradient p-8 text-white">
          <div className="relative z-10">
            <p className="font-body font-semibold text-white/70 mb-1 text-sm uppercase tracking-wide">Ready to explore?</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">Plan Your Next Adventure</h2>
            <p className="font-body text-white/70 mb-5 max-w-md">Build beautiful itineraries, track budgets, and share trips with friends.</p>
            <Link to="/trips/new" className="inline-flex items-center gap-2 bg-white text-terracotta-600 font-semibold px-6 py-3 rounded-xl hover:bg-sand-50 transition-all duration-200 shadow-lg">
              <PlusCircle size={18} />
              Plan New Trip
            </Link>
          </div>
          {/* Decorative circles */}
          <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full bg-white/5" />
          <div className="absolute -right-4 -bottom-12 w-64 h-64 rounded-full bg-white/5" />
        </div>

        {/* Recent Trips */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Trips</h2>
            <Link to="/trips" className="text-sm text-terracotta-500 font-semibold hover:text-terracotta-700 transition-colors">View all →</Link>
          </div>
          {loadingTrips ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3].map(i => <TripCardSkeleton key={i} />)}
            </div>
          ) : trips.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-terracotta-50 flex items-center justify-center mx-auto mb-4">
                <MapPin size={28} className="text-terracotta-400" />
              </div>
              <p className="font-display text-xl font-semibold text-charcoal mb-2">No trips yet</p>
              <p className="font-body text-sand-500 mb-5">Start planning your first adventure!</p>
              <Link to="/trips/new" className="btn-primary inline-flex items-center gap-2">
                <PlusCircle size={16} /> Create First Trip
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trips.slice(0, 3).map(trip => (
                <Link key={trip.id} to={`/trips/${trip.id}`} className="card overflow-hidden group cursor-pointer">
                  <div className="relative h-44 overflow-hidden">
                    {trip.cover_photo ? (
                      <img src={trip.cover_photo} alt={trip.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full earth-gradient flex items-center justify-center">
                        <MapPin size={32} className="text-terracotta-300" />
                      </div>
                    )}
                    <div className="absolute inset-0 cover-overlay" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="font-display text-lg font-bold text-white leading-tight">{trip.name}</h3>
                    </div>
                    {trip.stop_count > 0 && (
                      <div className="absolute top-3 right-3 bg-black/30 backdrop-blur-sm text-white text-xs font-semibold px-2 py-1 rounded-full">
                        {trip.stop_count} {trip.stop_count === 1 ? 'city' : 'cities'}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    {trip.start_date && (
                      <p className="font-body text-sm text-sand-500 flex items-center gap-1">
                        <span>{format(parseISO(trip.start_date), 'MMM d')}</span>
                        <span>—</span>
                        <span>{trip.end_date ? format(parseISO(trip.end_date), 'MMM d, yyyy') : 'Open-ended'}</span>
                      </p>
                    )}
                    {trip.description && (
                      <p className="font-body text-sm text-sand-400 mt-1 line-clamp-2">{trip.description}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Popular Destinations */}
        <div>
          <h2 className="section-title mb-4">Popular Destinations</h2>
          {loadingCities ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1,2,3,4,5,6,7,8].map(i => <CityCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {cities.map(city => (
                <div key={city.id} className="card overflow-hidden group cursor-pointer">
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={city.cover_image}
                      alt={city.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={e => e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400'}
                    />
                    <div className="absolute inset-0 cover-overlay" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <p className="font-display font-bold text-white text-sm">{city.name}</p>
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between">
                    <div>
                      <p className="font-body text-xs text-sand-500 truncate max-w-[80px]">{city.country}</p>
                      <StarRating score={city.popularity_score} />
                    </div>
                    <CostBadge index={city.cost_index} avgPrice={city.avg_cost} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
