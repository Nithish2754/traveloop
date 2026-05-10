import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PlusCircle, MapPin, Pencil, Trash2, Eye, Calendar } from 'lucide-react';
import { getTrips, deleteTrip } from '../api';
import AppLayout from '../components/AppLayout';
import { TripCardSkeleton } from '../components/Skeletons';
import { format, parseISO } from 'date-fns';

export default function TripList() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    getTrips().then(r => { setTrips(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteTrip(id);
      setTrips(t => t.filter(x => x.id !== id));
      toast.success('Trip deleted');
    } catch { toast.error('Failed to delete trip'); }
    finally { setDeleting(null); }
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="page-title">My Trips</h1>
            <p className="font-body text-sand-500 mt-1">{trips.length} {trips.length === 1 ? 'adventure' : 'adventures'} planned</p>
          </div>
          <Link to="/trips/new" className="btn-primary flex items-center gap-2">
            <PlusCircle size={18} /> New Trip
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => <TripCardSkeleton key={i} />)}
          </div>
        ) : trips.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="w-20 h-20 rounded-full bg-terracotta-50 flex items-center justify-center mx-auto mb-5">
              <MapPin size={36} className="text-terracotta-300" />
            </div>
            <h2 className="font-display text-2xl font-bold text-charcoal mb-2">No trips yet</h2>
            <p className="font-body text-sand-500 mb-6 max-w-xs mx-auto">Every great journey begins with a single plan. Create your first trip!</p>
            <Link to="/trips/new" className="btn-primary inline-flex items-center gap-2">
              <PlusCircle size={16} /> Plan First Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {trips.map(trip => (
              <div key={trip.id} className="card overflow-hidden group">
                {/* Cover */}
                <Link to={`/trips/${trip.id}`} className="block relative h-48 overflow-hidden">
                  {trip.cover_photo ? (
                    <img src={trip.cover_photo} alt={trip.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full earth-gradient flex items-center justify-center">
                      <MapPin size={36} className="text-terracotta-200" />
                    </div>
                  )}
                  <div className="absolute inset-0 cover-overlay" />
                  <div className="absolute top-3 left-3">
                    {trip.is_public && (
                      <span className="badge bg-forest-500/80 backdrop-blur text-white">Public</span>
                    )}
                  </div>
                  {trip.stop_count > 0 && (
                    <div className="absolute top-3 right-3 bg-black/30 backdrop-blur text-white text-xs font-semibold px-2 py-1 rounded-full">
                      {trip.stop_count} {trip.stop_count === 1 ? 'city' : 'cities'}
                    </div>
                  )}
                  <div className="absolute bottom-3 left-3">
                    <h3 className="font-display text-xl font-bold text-white">{trip.name}</h3>
                  </div>
                </Link>

                {/* Details */}
                <div className="p-4">
                  {trip.start_date && (
                    <div className="flex items-center gap-2 text-sand-500 text-sm font-body mb-2">
                      <Calendar size={14} />
                      <span>{format(parseISO(trip.start_date), 'MMM d')} – {trip.end_date ? format(parseISO(trip.end_date), 'MMM d, yyyy') : '…'}</span>
                    </div>
                  )}
                  {trip.description && (
                    <p className="font-body text-sm text-sand-400 line-clamp-2 mb-3">{trip.description}</p>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2 border-t border-sand-100">
                    <Link to={`/trips/${trip.id}`} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-terracotta-50 text-terracotta-600 text-sm font-semibold hover:bg-terracotta-100 transition-colors">
                      <Eye size={14} /> View
                    </Link>
                    <Link to={`/trips/${trip.id}/view`} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-forest-50 text-forest-600 text-sm font-semibold hover:bg-forest-100 transition-colors">
                      <MapPin size={14} /> Itinerary
                    </Link>
                    <button
                      onClick={() => handleDelete(trip.id, trip.name)}
                      disabled={deleting === trip.id}
                      className="p-2 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-colors"
                    >
                      {deleting === trip.id ? <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" /> : <Trash2 size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
