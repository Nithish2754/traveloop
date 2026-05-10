import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Users, Map, Star, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getAdminStats } from '../api';
import AppLayout from '../components/AppLayout';
import { format, parseISO } from 'date-fns';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then(r => { setStats(r.data); setLoading(false); })
      .catch(err => {
        if (err.response?.status === 403) toast.error('Admin access required');
        setLoading(false);
      });
  }, []);

  if (loading) return <AppLayout><div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" /></div></AppLayout>;

  if (!stats) return <AppLayout>
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      <h1 className="font-display text-2xl font-bold text-charcoal mb-2">Admin Access Required</h1>
      <p className="text-sand-500 font-body">You need admin privileges to view this page.</p>
    </div>
  </AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="page-title mb-8">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-terracotta-500', bg: 'bg-terracotta-50' },
            { label: 'Total Trips', value: stats.totalTrips, icon: Map, color: 'text-forest-600', bg: 'bg-forest-50' },
            { label: 'Top City Score', value: stats.popularCities?.[0]?.popularity_score || '-', icon: Star, color: 'text-sand-600', bg: 'bg-sand-50' },
            { label: 'Avg Trip/User', value: stats.totalUsers > 0 ? (stats.totalTrips / stats.totalUsers).toFixed(1) : 0, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-5">
              <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={18} className={color} />
              </div>
              <p className="font-display text-2xl font-bold text-charcoal">{value}</p>
              <p className="text-sm text-sand-500 font-body mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Popular cities */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold mb-4">Top Cities</h2>
            <div className="space-y-2">
              {stats.popularCities?.map((city, i) => (
                <div key={city.name} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-terracotta-100 text-terracotta-600 text-xs font-bold flex items-center justify-center">{i+1}</span>
                  <div className="flex-1">
                    <p className="font-body font-semibold text-sm text-charcoal">{city.name}</p>
                    <p className="text-xs text-sand-400">{city.country}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star size={12} className="text-sand-400 fill-sand-400" />
                    <span className="text-sm font-bold text-charcoal">{city.popularity_score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trips chart */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold mb-4">Trips Created (30 Days)</h2>
            {stats.tripsByDay?.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.tripsByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f5efe6" />
                  <XAxis dataKey="day" tickFormatter={d => format(parseISO(d), 'MMM d')} tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#e25d1e" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="text-sand-400 text-sm text-center py-8">No data yet</p>}
          </div>
        </div>

        {/* Recent users */}
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold mb-4">Recent Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead>
                <tr className="text-left text-sand-400 border-b border-sand-100">
                  <th className="pb-2 font-semibold">Name</th>
                  <th className="pb-2 font-semibold">Email</th>
                  <th className="pb-2 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-50">
                {stats.recentUsers?.map(u => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-medium text-charcoal">{u.name}</td>
                    <td className="py-2.5 text-sand-500">{u.email}</td>
                    <td className="py-2.5 text-sand-400">{format(parseISO(u.created_at), 'MMM d, yyyy')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
