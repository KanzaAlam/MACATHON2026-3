
import React, { useState, useEffect } from 'react';
import { ClothingItem, UserProfile } from '../types';
import { analyzeWardrobeItem } from '../services/geminiService';

interface DashboardProps {
  wardrobe: ClothingItem[];
  profile: UserProfile;
  onWornToday: (id: string) => void;
  onAction: (id: string, status: ClothingItem['status']) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ wardrobe, profile, onWornToday, onAction }) => {
  const [neglectAnalysis, setNeglectAnalysis] = useState<Record<string, string>>({});
  const activeItems = wardrobe.filter(i => i.status === 'active' || i.status === 'restyle');
  const donatedCount = wardrobe.filter(i => i.status === 'donated').length;
  const restyledCount = wardrobe.filter(i => i.status === 'restyle').length;

  // Items not worn in 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const neglectedItems = activeItems.filter(i => {
    if (i.isReserved) return false;
    const addedDate = new Date(i.addedDate);
    const lastWornDate = i.lastWorn ? new Date(i.lastWorn) : addedDate;
    return lastWornDate < sixMonthsAgo;
  });

  useEffect(() => {
    const fetchNeglectAnalysis = async () => {
      const topNeglected = neglectedItems.slice(0, 2);
      for (const item of topNeglected) {
        if (!neglectAnalysis[item.id]) {
          const result = await analyzeWardrobeItem(item, profile);
          setNeglectAnalysis(prev => ({ ...prev, [item.id]: result.reason }));
        }
      }
    };
    if (neglectedItems.length > 0) fetchNeglectAnalysis();
  }, [neglectedItems.length]);

  const getUsageColor = (count: number) => {
    if (count > 10) return 'text-emerald-600 bg-emerald-50';
    if (count > 2) return 'text-amber-600 bg-amber-50';
    return 'text-rose-600 bg-rose-50';
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="bg-emerald-800 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-emerald-200 text-sm font-medium">Hello, {profile.name}</p>
          <h2 className="text-2xl font-bold mt-1">Wardrobe Health</h2>
          <div className="flex gap-4 mt-6">
            <div className="flex-1 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <span className="block text-2xl font-bold">{activeItems.length}</span>
              <span className="text-xs text-emerald-100 uppercase tracking-widest">In Closet</span>
            </div>
            <div className="flex-1 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <span className="block text-2xl font-bold">{donatedCount}</span>
              <span className="text-xs text-emerald-100 uppercase tracking-widest">Donated</span>
            </div>
            <div className="flex-1 bg-white/10 p-4 rounded-2xl backdrop-blur-sm border border-white/10">
              <span className="block text-2xl font-bold">{restyledCount}</span>
              <span className="text-xs text-emerald-100 uppercase tracking-widest">Restyled</span>
            </div>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 opacity-10">
          <i className="fas fa-leaf text-[200px]"></i>
        </div>
      </div>

      {neglectedItems.length > 0 && (
        <div className="bg-rose-50 border border-rose-100 p-6 rounded-3xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-black text-rose-900 flex items-center gap-2">
              <i className="fas fa-ghost"></i>
              Neglected Items
            </h3>
            <span className="text-xs bg-rose-200 text-rose-800 px-2 py-1 rounded-full font-bold">UNTOUCHED 6+ MO</span>
          </div>
          <p className="text-rose-800/70 text-sm mb-6 font-medium italic">"Yo bro, why aren't you wearing these?"</p>
          
          <div className="space-y-4">
            {neglectedItems.slice(0, 3).map(item => (
              <div key={item.id} className="bg-white p-5 rounded-2xl shadow-sm border border-rose-100">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-400">
                    <i className="fas fa-tshirt"></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800">{item.name}</h4>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{item.category} • {item.color}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-black text-rose-500">{item.wearCount} Wears</p>
                  </div>
                </div>
                {neglectAnalysis[item.id] ? (
                  <div className="bg-gray-50 p-3 rounded-xl mb-4 border-l-4 border-rose-300">
                    <p className="text-[11px] text-gray-600 leading-relaxed italic">
                      <span className="font-bold text-rose-600">AI:</span> "{neglectAnalysis[item.id]}"
                    </p>
                  </div>
                ) : (
                  <div className="h-4 bg-gray-100 animate-pulse rounded-full w-2/3 mb-4"></div>
                )}
                <div className="flex gap-2">
                  <button onClick={() => onAction(item.id, 'donated')} className="flex-1 py-2 bg-rose-500 text-white rounded-lg text-xs font-bold hover:bg-rose-600">Donate</button>
                  <button onClick={() => onAction(item.id, 'restyle')} className="flex-1 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700">Restyle</button>
                  <button onClick={() => onAction(item.id, 'reserved')} className="flex-1 py-2 bg-amber-500 text-white rounded-lg text-xs font-bold hover:bg-amber-600">Reserve</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Closet Quick Actions</h3>
          <i className="fas fa-clock text-gray-400"></i>
        </div>
        {activeItems.length === 0 ? (
          <p className="text-gray-400 text-center py-8 italic">Your closet is empty.</p>
        ) : (
          <div className="space-y-3">
            {activeItems.slice(0, 5).map(item => (
              <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-50 hover:bg-gray-50 transition-colors">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                  <i className="fas fa-tshirt"></i>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-800">{item.name}</h4>
                  <p className="text-xs text-gray-500">{item.wearCount} Wears</p>
                </div>
                <button 
                  onClick={() => onWornToday(item.id)}
                  className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight hover:bg-emerald-600 hover:text-white transition-all"
                >
                  Worn Today
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
