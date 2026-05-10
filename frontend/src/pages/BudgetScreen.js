import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { getBudget, updateBudget } from '../api';
import AppLayout from '../components/AppLayout';

const CATEGORIES = [
  { key: 'transport_budget', label: 'Transport', color: '#e25d1e' },
  { key: 'stay_budget', label: 'Stay', color: '#437849' },
  { key: 'activity_budget', label: 'Activities', color: '#d88d2a' },
  { key: 'meals_budget', label: 'Meals', color: '#e8773c' },
  { key: 'misc_budget', label: 'Misc', color: '#328046' },
];

export default function BudgetScreen() {
  const { id } = useParams();
  const [budget, setBudget] = useState(null);
  const [inputs, setInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getBudget(id).then(r => {
      setBudget(r.data);
      const init = {};
      CATEGORIES.forEach(c => { init[c.key] = r.data[c.key] || 0; });
      setInputs(init);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const total = Object.values(inputs).reduce((a, v) => a + (parseFloat(v) || 0), 0);
  const estimated = budget?.estimated_activity_cost || 0;
  const overBudget = estimated > (inputs.activity_budget || 0);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateBudget(id, inputs);
      toast.success('Budget saved!');
    } catch { toast.error('Failed to save budget'); }
    finally { setSaving(false); }
  };

  const pieData = CATEGORIES.map(c => ({ name: c.label, value: parseFloat(inputs[c.key]) || 0, color: c.color })).filter(d => d.value > 0);
  const barData = CATEGORIES.map(c => ({
    name: c.label,
    Budgeted: parseFloat(inputs[c.key]) || 0,
    Estimated: c.key === 'activity_budget' ? estimated : 0,
  }));

  if (loading) return <AppLayout><div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" /></div></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="page-title">Trip Budget</h1>
            <p className="text-sand-500 font-body mt-1">Total budgeted: <span className="font-bold text-charcoal">${total.toFixed(2)}</span></p>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TrendingUp size={16} />}
            Save Budget
          </button>
        </div>

        {overBudget && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6">
            <AlertTriangle size={18} />
            <p className="font-body font-semibold text-sm">Activity costs (${estimated.toFixed(2)}) exceed your activity budget (${parseFloat(inputs.activity_budget || 0).toFixed(2)})</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Input fields */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold mb-5">Budget by Category</h2>
            <div className="space-y-4">
              {CATEGORIES.map(cat => (
                <div key={cat.key}>
                  <label className="input-label flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    {cat.label}
                  </label>
                  <div className="relative">
                    <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400" />
                    <input
                      type="number"
                      min="0"
                      value={inputs[cat.key] || ''}
                      onChange={e => setInputs(prev => ({ ...prev, [cat.key]: e.target.value }))}
                      className="input-field pl-8"
                      placeholder="0"
                    />
                  </div>
                  {cat.key === 'activity_budget' && estimated > 0 && (
                    <p className="text-xs text-sand-500 mt-1">Estimated from activities: ${estimated.toFixed(2)}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Pie chart */}
          <div className="card p-6">
            <h2 className="font-display text-xl font-bold mb-4">Breakdown</h2>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-sand-400 text-sm">Enter budget amounts to see chart</div>
            )}
          </div>
        </div>

        {/* Bar chart */}
        <div className="card p-6">
          <h2 className="font-display text-xl font-bold mb-4">Budgeted vs. Estimated</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5efe6" />
              <XAxis dataKey="name" tick={{ fontFamily: 'DM Sans', fontSize: 12 }} />
              <YAxis tick={{ fontFamily: 'DM Sans', fontSize: 12 }} />
              <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="Budgeted" fill="#e25d1e" radius={[4,4,0,0]} />
              <Bar dataKey="Estimated" fill="#437849" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
}
