import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, List, MapPin, Clock, DollarSign } from 'lucide-react';
import { getTripFull } from '../api';
import AppLayout from '../components/AppLayout';
import { format, parseISO, eachDayOfInterval } from 'date-fns';

const TYPE_COLORS = {
  sightseeing: 'badge-terracotta',
  food: 'badge-sand',
  adventure: 'badge-blue',
  culture: 'badge-purple',
  shopping: 'bg-pink-100 text-pink-700 badge',
  wellness: 'badge-forest',
  nightlife: 'bg-indigo-100 text-indigo-700 badge',
};

export default function ItineraryView() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('timeline');

  useEffect(() => {
    getTripFull(id)
      .then(r => { setTrip(r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load itinerary'); setLoading(false); });
  }, [id]);

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" />
      </div>
    </AppLayout>
  );
  if (!trip) return <AppLayout><div className="p-8 text-center text-sand-500">Trip not found</div></AppLayout>;

  const totalCost = trip.stops?.reduce((sum, stop) =>
    sum + stop.activities.reduce((s, a) => s + parseFloat(a.cost || 0), 0), 0) || 0;

  return (
    <AppLayout>
      {/* Hero */}
      <div className="relative h-56 md:h-72 overflow-hidden">
        {trip.cover_photo ? (
          <img src={trip.cover_photo} alt={trip.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full hero-gradient" />
        )}
        <div className="absolute inset-0 cover-overlay" />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <Link to={`/trips/${id}`} className="inline-flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-body mb-3 transition-colors">
            <ArrowLeft size={14} /> Back to Builder
          </Link>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white">{trip.name}</h1>
          {trip.start_date && (
            <p className="text-white/70 font-body mt-1">
              {format(parseISO(trip.start_date), 'MMMM d')} – {trip.end_date ? format(parseISO(trip.end_date), 'MMMM d, yyyy') : 'Open-ended'}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats & view toggle */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sand-500 font-body text-sm">
              <MapPin size={15} className="text-terracotta-500" />
              <span className="font-semibold text-charcoal">{trip.stops?.length || 0}</span> stops
            </div>
            <div className="flex items-center gap-1.5 text-sand-500 font-body text-sm">
              <DollarSign size={15} className="text-forest-500" />
              Est. <span className="font-semibold text-charcoal">${totalCost.toFixed(0)}</span>
            </div>
          </div>
          <div className="flex bg-sand-100 p-1 rounded-xl gap-1">
            <button onClick={() => setViewMode('timeline')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === 'timeline' ? 'bg-white shadow-sm text-charcoal' : 'text-sand-500'}`}>
              <List size={14} /> Timeline
            </button>
            <button onClick={() => setViewMode('calendar')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === 'calendar' ? 'bg-white shadow-sm text-charcoal' : 'text-sand-500'}`}>
              <Calendar size={14} /> Calendar
            </button>
          </div>
        </div>

        {/* Timeline View */}
        {viewMode === 'timeline' && (
          <div className="space-y-6 animate-fade-in">
            {(!trip.stops || trip.stops.length === 0) ? (
              <div className="card p-12 text-center">
                <MapPin size={32} className="text-sand-300 mx-auto mb-3" />
                <p className="font-body text-sand-500">No stops in this itinerary yet.</p>
                <Link to={`/trips/${id}`} className="btn-primary inline-flex items-center gap-2 mt-4">Add Stops</Link>
              </div>
            ) : trip.stops.map((stop, idx) => (
              <div key={stop.id} className="flex gap-4">
                {/* Timeline line */}
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-terracotta-500 flex items-center justify-center text-white text-sm font-bold font-body flex-shrink-0">
                    {idx + 1}
                  </div>
                  {idx < trip.stops.length - 1 && <div className="flex-1 w-0.5 bg-sand-200 mt-2 mb-2 min-h-8" />}
                </div>
                <div className="flex-1 pb-2">
                  <div className="card overflow-hidden">
                    <div className="relative h-32 overflow-hidden">
                      <img src={stop.cover_image} alt={stop.city_name} className="w-full h-full object-cover"
                        onError={e => e.target.src='https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400'} />
                      <div className="absolute inset-0 cover-overlay" />
                      <div className="absolute bottom-3 left-4">
                        <h3 className="font-display text-xl font-bold text-white">{stop.city_name}</h3>
                        <p className="text-white/70 text-sm">{stop.country}</p>
                      </div>
                      {stop.start_date && (
                        <div className="absolute top-3 right-3 bg-black/30 backdrop-blur text-white text-xs px-2 py-1 rounded-full">
                          {format(parseISO(stop.start_date), 'MMM d')} {stop.end_date && `– ${format(parseISO(stop.end_date), 'MMM d')}`}
                        </div>
                      )}
                    </div>
                    {stop.activities.length > 0 && (
                      <div className="p-4 space-y-2">
                        {stop.activities.map(act => (
                          <div key={act.id} className="flex items-center gap-3 p-2.5 bg-parchment rounded-xl">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-body font-semibold text-sm text-charcoal">{act.name}</span>
                                <span className={TYPE_COLORS[act.type] || 'badge-sand'}>{act.type}</span>
                              </div>
                              <div className="flex items-center gap-3 mt-0.5">
                                {act.scheduled_time && <span className="text-xs text-sand-500 flex items-center gap-1"><Clock size={10} />{act.scheduled_time}</span>}
                                <span className="text-xs text-sand-500 flex items-center gap-1"><DollarSign size={10} />${act.cost}</span>
                                <span className="text-xs text-sand-500 flex items-center gap-1"><Clock size={10} />{act.duration_minutes}m</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Calendar View */}
        {viewMode === 'calendar' && trip.start_date && trip.end_date && (
          <div className="animate-fade-in">
            <div className="card p-4 overflow-x-auto">
              <div className="grid grid-cols-7 gap-1 min-w-[500px]">
                {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                  <div key={d} className="text-center text-xs font-semibold text-sand-500 py-2">{d}</div>
                ))}
                {eachDayOfInterval({ start: parseISO(trip.start_date), end: parseISO(trip.end_date) }).map(day => {
                  const dayStr = format(day, 'yyyy-MM-dd');
                  const matchedStop = trip.stops?.find(s => {
                    if (!s.start_date || !s.end_date) return false;
                    return dayStr >= s.start_date && dayStr <= s.end_date;
                  });
                  return (
                    <div key={dayStr} className={`min-h-16 p-1.5 rounded-lg border text-xs ${matchedStop ? 'bg-terracotta-50 border-terracotta-200' : 'bg-white border-sand-100'}`}>
                      <p className="font-bold text-sand-600 mb-0.5">{format(day, 'd')}</p>
                      {matchedStop && <p className="text-terracotta-600 font-semibold truncate">{matchedStop.city_name}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {viewMode === 'calendar' && (!trip.start_date || !trip.end_date) && (
          <div className="card p-8 text-center">
            <p className="text-sand-500 font-body">Add start and end dates to your trip to see the calendar view.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
