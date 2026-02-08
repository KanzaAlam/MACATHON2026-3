
import React, { useState } from 'react';
import { ClothingItem } from '../types';
import { CLOTHING_TYPES, COLORS } from '../constants';

interface WardrobeManagerProps {
  wardrobe: ClothingItem[];
  onAddItem: (item: ClothingItem) => void;
  onWornToday: (id: string) => void;
}

const WardrobeManager: React.FC<WardrobeManagerProps> = ({ wardrobe, onAddItem, onWornToday }) => {
  const [showForm, setShowForm] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'T-Shirt', color: 'Black' });

  const activeItems = wardrobe.filter(i => i.status === 'active' || i.status === 'reserved' || i.status === 'restyle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name) return;

    onAddItem({
      id: Math.random().toString(36).substr(2, 9),
      name: newItem.name,
      category: newItem.category,
      color: newItem.color,
      wearCount: 0,
      status: 'active',
      isReserved: false,
      addedDate: new Date().toISOString()
    });
    setNewItem({ name: '', category: 'T-Shirt', color: 'Black' });
    setShowForm(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-bold text-gray-900">Your Closet</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-600 text-white w-10 h-10 rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <i className={`fas ${showForm ? 'fa-times' : 'fa-plus'}`}></i>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-md border border-emerald-100 space-y-4 animate-slideDown">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Item Name</label>
            <input 
              required
              type="text" 
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g. Favorite Denim Jacket"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Category</label>
              <select 
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CLOTHING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Color</label>
              <select 
                value={newItem.color}
                onChange={(e) => setNewItem({ ...newItem, color: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {COLORS.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold shadow-md hover:bg-emerald-700 transition-colors">
            Add to Wardrobe
          </button>
        </form>
      )}

      <div className="grid grid-cols-2 gap-4">
        {activeItems.map(item => (
          <div key={item.id} className="bg-white p-4 rounded-2xl border border-gray-100 hover:border-emerald-200 transition-all group flex flex-col">
            <div className="aspect-square bg-gray-100 rounded-xl mb-3 flex items-center justify-center relative overflow-hidden">
               <i className="fas fa-tshirt text-3xl text-gray-300 group-hover:scale-125 transition-transform duration-300"></i>
               {item.isReserved && (
                 <div className="absolute top-2 right-2 bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold">RESERVED</div>
               )}
            </div>
            <h3 className="font-bold text-gray-800 truncate">{item.name}</h3>
            <div className="flex justify-between items-center mt-1 mb-4">
              <span className="text-[10px] text-gray-400 font-bold uppercase">{item.category}</span>
              <span className="text-xs text-emerald-600 font-medium">{item.wearCount} wears</span>
            </div>
            <button 
              onClick={() => onWornToday(item.id)}
              className="mt-auto w-full py-2 bg-gray-50 text-gray-600 rounded-xl text-[10px] font-black uppercase border border-gray-100 hover:bg-emerald-600 hover:text-white transition-all"
            >
              Worn Today
            </button>
          </div>
        ))}
        {activeItems.length === 0 && !showForm && (
           <div className="col-span-2 py-20 text-center space-y-4">
              <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-gray-300">
                <i className="fas fa-box-open text-3xl"></i>
              </div>
              <p className="text-gray-400">Nothing here yet. Click the + to start your digital closet.</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default WardrobeManager;
