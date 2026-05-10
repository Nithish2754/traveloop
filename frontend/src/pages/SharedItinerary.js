import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Share2, Copy, Twitter, MapPin, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { getSharedTrip, cloneTrip } from '../api';
import { useAuth } from '../context/AuthContext';
import { format, parseISO } from 'date-fns';

const TYPE_COLORS = {
  sightseeing: 'badge-terracotta', food: 'badge-sand', adventure: 'badge-blue',
  culture: 'badge-purple', shopping: 'bg-pink-100 text-pink-700 badge',
};

export default function SharedItinerary() {
  const { token } = useParams();
  const { user } = useAuth();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cloning, setCloning] = useState(false);
  const [cloned, setCloned] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    getSharedTrip(token)
      .then(r => { setTrip(r.data); setLoading(false); })
      .catch(() => { setNotFound(true); setLoading(false); });
  }, [token]);

  const handleClone = async () => {
    if (!user) { toast.error('Please log in to copy this trip'); return; }
    setCloning(true);
    try {
      await cloneTrip(token);
      setCloned(true);
      toast.success('Trip copied to your account!');
    } catch { toast.error('Failed to copy trip'); }
    finally { setCloning(false); }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied!');
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-cream">
      <div className="w-10 h-10 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" />
    </div>
  );

  if (notFound) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center">
        <MapPin size={48} className="text-sand-300 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold text-charcoal mb-2">Trip Not Found</h1>
        <p className="text-sand-500 font-body">This trip may be private or the link may be invalid.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="relative h-72 overflow-hidden">
        {trip.cover_photo ? (
          <img src={trip.cover_photo} alt={trip.name} className="w-full h-full object-cover" />
        ) : <div className="w-full h-full hero-gradient" />}
        <div className="absolute inset-0 cover-overlay" />
        <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
          <div>
            <p className="text-white/60 text-sm font-body mb-1">Shared Itinerary</p>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-white">{trip.name}</h1>
            {trip.start_date && (
              <p className="text-white/70 mt-1">{format(parseISO(trip.start_date), 'MMM d')} – {trip.end_date ? format(parseISO(trip.end_date), 'MMM d, yyyy') : '…'}</p>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        {/* Action bar */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button onClick={handleClone} disabled={cloning || cloned} className="btn-primary flex items-center gap-2">
            {cloned ? <><CheckCircle size={16} /> Copied!</> : cloning ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Copy size={16} />}
            {cloned ? 'Trip Saved' : 'Copy This Trip'}
          </button>
          <button onClick={copyLink} className="btn-secondary flex items-center gap-2">
            <Share2 size={16} /> Copy Link
          </button>
          <a href={`https://twitter.com/intent/tweet?text=Check out this amazing trip: ${trip.name}&url=${encodeURIComponent(window.location.href)}`}
            target="_blank" rel="noopener noreferrer" className="btn-secondary flex items-center gap-2">
            <Twitter size={16} /> Share
          </a>
        </div>

        {/* Description */}
        {trip.description && (
          <div className="card p-5 mb-6">
            <p className="font-body text-charcoal">{trip.description}</p>
          </div>
        )}

        {/* Stops */}
        <div className="space-y-5">
          {trip.stops?.map((stop, idx) => (
            <div key={stop.id} className="card overflow-hidden">
              <div className="relative h-36">
                <img src={stop.cover_image} alt={stop.city_name} className="w-full h-full object-cover"
                  onError={e => e.target.src='https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400'} />
                <div className="absolute inset-0 cover-overlay" />
                <div className="absolute bottom-3 left-4">
                  <h3 className="font-display text-xl font-bold text-white">{stop.city_name}</h3>
                  <p className="text-white/70 text-sm">{stop.country}</p>
                </div>
                <div className="absolute top-3 left-4 bg-white/20 backdrop-blur text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">
                  {idx + 1}
                </div>
              </div>
              {stop.activities.length > 0 && (
                <div className="p-4 space-y-2">
                  {stop.activities.map(act => (
                    <div key={act.id} className="flex items-center gap-3 p-2.5 bg-parchment rounded-xl">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-body font-semibold text-sm text-charcoal">{act.name}</span>
                          <span className={TYPE_COLORS[act.type] || 'badge-sand'}>{act.type}</span>
                        </div>
                        <div className="flex gap-3 mt-0.5">
                          <span className="text-xs text-sand-500 flex items-center gap-1"><DollarSign size={10} />${act.cost}</span>
                          <span className="text-xs text-sand-500 flex items-center gap-1"><Clock size={10} />{act.duration_minutes}m</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
