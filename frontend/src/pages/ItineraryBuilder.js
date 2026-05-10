import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft, Plus, GripVertical, Trash2, MapPin, Search, X,
  Star, DollarSign, Clock, ChevronRight, Activity
} from 'lucide-react';
import {
  getTrip, getStops, addStop, deleteStop, reorderStops,
  getCities, getActivities, addStopActivity, removeStopActivity, getStopActivities
} from '../api';
import AppLayout from '../components/AppLayout';
import { format, parseISO } from 'date-fns';

// ── City Search Modal ─────────────────────────────────────────────────────────
function CitySearchModal({ tripId, onAdd, onClose }) {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await getCities({ search: query, limit: 12 });
        setCities(res.data);
      } catch {} finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    getCities({ limit: 12 }).then(r => setCities(r.data)).catch(() => {});
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box max-w-lg" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-bold">Add a City Stop</h3>
          <button onClick={onClose} className="text-sand-400 hover:text-charcoal"><X size={20} /></button>
        </div>
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search cities..."
            className="input-field pl-9"
          />
        </div>
        <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
          {loading ? (
            <div className="py-8 text-center text-sand-400 font-body text-sm">Searching...</div>
          ) : cities.map(city => (
            <button
              key={city.id}
              onClick={() => { onAdd(city); onClose(); }}
              className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-terracotta-50 transition-colors text-left group"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
                <img src={city.cover_image} alt={city.name} className="w-full h-full object-cover" onError={e => e.target.src='https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=100'} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-charcoal font-body">{city.name}</p>
                <p className="text-sm text-sand-500 font-body">{city.country} · {city.region}</p>
              </div>
              <div className="flex items-center gap-1 text-sand-400 group-hover:text-terracotta-500 transition-colors">
                <Star size={12} className="fill-current" />
                <span className="text-xs font-semibold">{city.popularity_score}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Activity Search Modal ─────────────────────────────────────────────────────
function ActivityModal({ stop, onClose }) {
  const [activities, setActivities] = useState([]);
  const [added, setAdded] = useState(new Set());
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [stopActivities, setStopActivities] = useState([]);

  const types = ['sightseeing','food','adventure','culture','shopping','wellness','nightlife'];

  useEffect(() => {
    Promise.all([
      getActivities({ city_id: stop.city_id }),
      getStopActivities(stop.id),
    ]).then(([actRes, saRes]) => {
      setActivities(actRes.data);
      setStopActivities(saRes.data);
      setAdded(new Set(saRes.data.map(sa => sa.activity_id)));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [stop]);

  const toggle = async (activity) => {
    if (added.has(activity.id)) {
      const sa = stopActivities.find(s => s.activity_id === activity.id);
      if (sa) {
        try { await removeStopActivity(sa.id); setAdded(prev => { const n = new Set(prev); n.delete(activity.id); return n; }); }
        catch { toast.error('Failed to remove activity'); }
      }
    } else {
      try {
        const res = await addStopActivity(stop.id, { activity_id: activity.id });
        setStopActivities(prev => [...prev, res.data]);
        setAdded(prev => new Set([...prev, activity.id]));
        toast.success('Activity added!');
      } catch (err) { toast.error(err.response?.data?.error || 'Failed to add'); }
    }
  };

  const filtered = typeFilter ? activities.filter(a => a.type === typeFilter) : activities;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box max-w-2xl w-full max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-xl font-bold">Activities in {stop.city_name}</h3>
            <p className="text-sm text-sand-500">{added.size} added</p>
          </div>
          <button onClick={onClose}><X size={20} className="text-sand-400" /></button>
        </div>
        <div className="flex gap-2 flex-wrap mb-4">
          <button onClick={() => setTypeFilter('')} className={`badge cursor-pointer ${!typeFilter ? 'badge-terracotta' : 'bg-sand-100 text-sand-600'}`}>All</button>
          {types.map(t => (
            <button key={t} onClick={() => setTypeFilter(t === typeFilter ? '' : t)} className={`badge cursor-pointer capitalize ${typeFilter === t ? 'badge-terracotta' : 'bg-sand-100 text-sand-600'}`}>{t}</button>
          ))}
        </div>
        <div className="overflow-y-auto flex-1 space-y-2 scrollbar-hide">
          {loading ? <div className="py-8 text-center text-sand-400">Loading activities...</div> :
           filtered.map(act => (
            <div key={act.id} className="flex items-center gap-3 p-3 rounded-xl border border-sand-100 hover:border-terracotta-200 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="font-semibold text-sm text-charcoal font-body">{act.name}</p>
                  <span className="badge-terracotta capitalize">{act.type}</span>
                </div>
                <p className="text-xs text-sand-400 line-clamp-1">{act.description}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-sand-500 flex items-center gap-1"><DollarSign size={10} />${act.cost}</span>
                  <span className="text-xs text-sand-500 flex items-center gap-1"><Clock size={10} />{act.duration_minutes}m</span>
                </div>
              </div>
              <button
                onClick={() => toggle(act)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${added.has(act.id) ? 'bg-forest-500 text-white hover:bg-red-500' : 'bg-terracotta-50 text-terracotta-600 hover:bg-terracotta-100'}`}
              >
                {added.has(act.id) ? 'Remove' : 'Add'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Sortable Stop Card ────────────────────────────────────────────────────────
function StopCard({ stop, onDelete, onActivities }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} className="card p-4 flex gap-3">
      <button {...attributes} {...listeners} className="text-sand-300 hover:text-sand-500 cursor-grab active:cursor-grabbing mt-1 flex-shrink-0">
        <GripVertical size={18} />
      </button>
      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0">
        <img src={stop.cover_image} alt={stop.city_name} className="w-full h-full object-cover" onError={e => e.target.src='https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=100'} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-display font-bold text-charcoal">{stop.city_name}</h4>
            <p className="text-sm text-sand-500">{stop.country}</p>
            {stop.start_date && (
              <p className="text-xs text-sand-400 mt-0.5">
                {format(parseISO(stop.start_date), 'MMM d')} – {stop.end_date ? format(parseISO(stop.end_date), 'MMM d') : '…'}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onActivities(stop)} className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1">
              <Activity size={13} /> Activities
            </button>
            <button onClick={() => onDelete(stop.id)} className="p-1.5 text-sand-300 hover:text-red-500 transition-colors">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main Itinerary Builder ────────────────────────────────────────────────────
export default function ItineraryBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCityModal, setShowCityModal] = useState(false);
  const [activityStop, setActivityStop] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    Promise.all([getTrip(id), getStops(id)])
      .then(([tripRes, stopsRes]) => {
        setTrip(tripRes.data);
        setStops(stopsRes.data);
        setLoading(false);
      }).catch(() => { toast.error('Failed to load trip'); setLoading(false); });
  }, [id]);

  const handleAddCity = async (city) => {
    try {
      const res = await addStop({ trip_id: id, city_id: city.id });
      setStops(prev => [...prev, { ...res.data, city_name: city.name, country: city.country, cover_image: city.cover_image, city_id: city.id }]);
      toast.success(`${city.name} added!`);
    } catch { toast.error('Failed to add stop'); }
  };

  const handleDeleteStop = async (stopId) => {
    try {
      await deleteStop(stopId);
      setStops(prev => prev.filter(s => s.id !== stopId));
      toast.success('Stop removed');
    } catch { toast.error('Failed to remove stop'); }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = stops.findIndex(s => s.id === active.id);
    const newIdx = stops.findIndex(s => s.id === over.id);
    const reordered = arrayMove(stops, oldIdx, newIdx).map((s, i) => ({ ...s, order_index: i }));
    setStops(reordered);
    try {
      await reorderStops(reordered.map(s => ({ id: s.id, order_index: s.order_index })));
    } catch { toast.error('Failed to save order'); }
  };

  if (loading) return (
    <AppLayout><div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" /></div></AppLayout>
  );

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <button onClick={() => navigate('/trips')} className="flex items-center gap-2 text-sand-500 hover:text-charcoal font-body font-medium mb-6 transition-colors">
          <ArrowLeft size={18} /> My Trips
        </button>

        {/* Trip header */}
        {trip?.cover_photo && (
          <div className="relative h-48 rounded-2xl overflow-hidden mb-6 shadow-card">
            <img src={trip.cover_photo} alt={trip.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 cover-overlay" />
            <div className="absolute bottom-4 left-4">
              <h1 className="font-display text-2xl font-bold text-white">{trip?.name}</h1>
            </div>
          </div>
        )}
        {!trip?.cover_photo && <h1 className="page-title mb-2">{trip?.name}</h1>}

        {/* Quick links */}
        <div className="flex gap-2 flex-wrap mb-6">
          {[
            { to: `/trips/${id}/view`, label: 'View Itinerary' },
            { to: `/trips/${id}/budget`, label: 'Budget' },
            { to: `/trips/${id}/packing`, label: 'Packing' },
            { to: `/trips/${id}/notes`, label: 'Notes' },
          ].map(l => (
            <Link key={l.to} to={l.to} className="badge-terracotta cursor-pointer hover:bg-terracotta-200 transition-colors py-1 px-3">{l.label}</Link>
          ))}
        </div>

        {/* Add stop */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title text-xl">Stops ({stops.length})</h2>
          <button onClick={() => setShowCityModal(true)} className="btn-primary flex items-center gap-2 py-2">
            <Plus size={16} /> Add Stop
          </button>
        </div>

        {stops.length === 0 ? (
          <div className="card p-12 text-center">
            <MapPin size={32} className="text-sand-300 mx-auto mb-3" />
            <p className="font-body text-sand-500">No stops yet. Add your first city!</p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={stops.map(s => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-3">
                {stops.map((stop) => (
                  <StopCard
                    key={stop.id}
                    stop={stop}
                    onDelete={handleDeleteStop}
                    onActivities={(s) => setActivityStop(s)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        <div className="mt-6 flex justify-end">
          <Link to={`/trips/${id}/view`} className="btn-primary flex items-center gap-2">
            View Full Itinerary <ChevronRight size={16} />
          </Link>
        </div>
      </div>

      {showCityModal && <CitySearchModal tripId={id} onAdd={handleAddCity} onClose={() => setShowCityModal(false)} />}
      {activityStop && <ActivityModal stop={activityStop} onClose={() => setActivityStop(null)} />}
    </AppLayout>
  );
}
