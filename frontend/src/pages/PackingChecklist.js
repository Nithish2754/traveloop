import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Trash2, RotateCcw, CheckCircle2, Circle, Package } from 'lucide-react';
import { getPackingItems, addPackingItem, updatePackingItem, deletePackingItem, resetPacking } from '../api';
import AppLayout from '../components/AppLayout';

const CATEGORIES = ['clothing','documents','electronics','toiletries','other'];
const CAT_ICONS = { clothing:'👕', documents:'📄', electronics:'💻', toiletries:'🧴', other:'📦' };
const CAT_COLORS = {
  clothing: 'bg-blue-50 text-blue-700 border-blue-200',
  documents: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  electronics: 'bg-purple-50 text-purple-700 border-purple-200',
  toiletries: 'bg-green-50 text-green-700 border-green-200',
  other: 'bg-sand-50 text-sand-700 border-sand-200',
};

export default function PackingChecklist() {
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState('');
  const [newCat, setNewCat] = useState('other');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    getPackingItems(id).then(r => { setItems(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    setAdding(true);
    try {
      const res = await addPackingItem(id, { name: newItem.trim(), category: newCat });
      setItems(prev => [...prev, res.data]);
      setNewItem('');
      toast.success('Item added!');
    } catch { toast.error('Failed to add item'); }
    finally { setAdding(false); }
  };

  const handleToggle = async (item) => {
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_packed: !i.is_packed } : i));
    try { await updatePackingItem(item.id, { is_packed: !item.is_packed }); }
    catch { setItems(prev => prev.map(i => i.id === item.id ? { ...i, is_packed: item.is_packed } : i)); }
  };

  const handleDelete = async (itemId) => {
    setItems(prev => prev.filter(i => i.id !== itemId));
    try { await deletePackingItem(itemId); }
    catch { toast.error('Failed to delete'); }
  };

  const handleReset = async () => {
    if (!window.confirm('Uncheck all items?')) return;
    try {
      await resetPacking(id);
      setItems(prev => prev.map(i => ({ ...i, is_packed: false })));
      toast.success('All unchecked!');
    } catch { toast.error('Failed to reset'); }
  };

  const packed = items.filter(i => i.is_packed).length;
  const progress = items.length > 0 ? (packed / items.length) * 100 : 0;

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const catItems = items.filter(i => i.category === cat);
    if (catItems.length > 0) acc[cat] = catItems;
    return acc;
  }, {});

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="page-title">Packing List</h1>
            <p className="font-body text-sand-500 mt-1">{packed} of {items.length} items packed</p>
          </div>
          {items.length > 0 && (
            <button onClick={handleReset} className="btn-ghost flex items-center gap-1.5 text-sm">
              <RotateCcw size={14} /> Reset
            </button>
          )}
        </div>

        {/* Progress bar */}
        {items.length > 0 && (
          <div className="card p-5 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-body text-sm font-semibold text-charcoal">Packing Progress</span>
              <span className="font-body text-sm font-bold text-terracotta-500">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-sand-100 rounded-full h-3 overflow-hidden">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-terracotta-400 to-terracotta-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            {progress === 100 && (
              <p className="text-center text-forest-600 font-semibold font-body text-sm mt-2">🎉 All packed! Ready to go!</p>
            )}
          </div>
        )}

        {/* Add item */}
        <form onSubmit={handleAdd} className="card p-5 mb-6">
          <h3 className="font-body font-semibold text-charcoal mb-3 flex items-center gap-2">
            <Package size={16} className="text-terracotta-500" /> Add Item
          </h3>
          <div className="flex gap-2">
            <select value={newCat} onChange={e => setNewCat(e.target.value)} className="input-field w-auto flex-shrink-0 pr-8">
              {CATEGORIES.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
            <input
              value={newItem}
              onChange={e => setNewItem(e.target.value)}
              placeholder="Item name..."
              className="input-field flex-1"
            />
            <button type="submit" disabled={adding || !newItem.trim()} className="btn-primary px-4 py-2">
              {adding ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus size={18} />}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="card p-12 text-center">
            <Package size={32} className="text-sand-300 mx-auto mb-3" />
            <p className="font-body text-sand-500">No items yet. Start adding to your packing list!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([cat, catItems]) => (
              <div key={cat} className="card overflow-hidden">
                <div className={`flex items-center gap-2 px-4 py-2.5 border-b border-sand-100 ${CAT_COLORS[cat]}`}>
                  <span>{CAT_ICONS[cat]}</span>
                  <span className="font-body font-semibold text-sm capitalize">{cat}</span>
                  <span className="ml-auto text-xs opacity-70">{catItems.filter(i=>i.is_packed).length}/{catItems.length}</span>
                </div>
                <div className="divide-y divide-sand-50">
                  {catItems.map(item => (
                    <div key={item.id} className={`flex items-center gap-3 px-4 py-3 transition-colors ${item.is_packed ? 'bg-forest-50/50' : ''}`}>
                      <button onClick={() => handleToggle(item)} className="text-sand-300 hover:text-terracotta-500 transition-colors flex-shrink-0">
                        {item.is_packed
                          ? <CheckCircle2 size={20} className="text-forest-500" />
                          : <Circle size={20} />
                        }
                      </button>
                      <span className={`font-body flex-1 text-sm ${item.is_packed ? 'line-through text-sand-400' : 'text-charcoal'}`}>
                        {item.name}
                      </span>
                      <button onClick={() => handleDelete(item.id)} className="text-sand-200 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
