
import React, { useState, useEffect } from 'react';
import { ClothingItem, UserProfile, ActionHistory } from './types';
import Dashboard from './components/Dashboard';
import WardrobeManager from './components/WardrobeManager';
import SwipeInterface from './components/SwipeInterface';
import ShoppingAssistant from './components/ShoppingAssistant';
import ProfileSetup from './components/ProfileSetup';

import './index.css';


const App: React.FC = () => {
  const [view, setView] = useState<'onboarding' | 'dashboard' | 'wardrobe' | 'swipe' | 'chat'>('onboarding');
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [history, setHistory] = useState<ActionHistory[]>([]);

  useEffect(() => {
    const savedWardrobe = localStorage.getItem('eco_wardrobe');
    const savedProfile = localStorage.getItem('eco_profile');
    if (savedWardrobe) setWardrobe(JSON.parse(savedWardrobe));
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
      setView('dashboard');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('eco_wardrobe', JSON.stringify(wardrobe));
    if (profile) localStorage.setItem('eco_profile', JSON.stringify(profile));
  }, [wardrobe, profile]);

  const handleProfileComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setView('dashboard');
  };

  const addItem = (item: ClothingItem) => {
    setWardrobe(prev => [...prev, item]);
  };

  const markItemAsWorn = (id: string) => {
    setWardrobe(prev => prev.map(i => 
      i.id === id ? { ...i, wearCount: i.wearCount + 1, lastWorn: new Date().toISOString() } : i
    ));
  };

  const updateItemStatus = (id: string, status: ClothingItem['status']) => {
    const item = wardrobe.find(i => i.id === id);
    if (!item) return;

    setHistory(prev => [...prev, { itemId: id, prevStatus: item.status, newStatus: status }]);
    setWardrobe(prev => prev.map(i => 
      i.id === id ? { 
        ...i, 
        status, 
        isReserved: status === 'reserved' || i.isReserved 
      } : i
    ));
  };

  const undoLastAction = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setWardrobe(prev => prev.map(i => i.id === last.itemId ? { ...i, status: last.prevStatus, isReserved: last.prevStatus === 'reserved' } : i));
    setHistory(prev => prev.slice(0, -1));
  };

  const renderView = () => {
    if (!profile || view === 'onboarding') return <ProfileSetup onComplete={handleProfileComplete} />;

    switch (view) {
      case 'dashboard':
        return <Dashboard wardrobe={wardrobe} profile={profile} onWornToday={markItemAsWorn} onAction={updateItemStatus} />;
      case 'wardrobe':
        return <WardrobeManager wardrobe={wardrobe} onAddItem={addItem} onWornToday={markItemAsWorn} />;
      case 'swipe':
        return (
          <SwipeInterface 
            wardrobe={wardrobe} 
            profile={profile} 
            onAction={updateItemStatus} 
            onUndo={undoLastAction}
            historyCount={history.length}
          />
        );
      case 'chat':
        return <ShoppingAssistant wardrobe={wardrobe} profile={profile} />;
      default:
        return <Dashboard wardrobe={wardrobe} profile={profile} onWornToday={markItemAsWorn} onAction={updateItemStatus} />;
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gray-50 text-gray-900 selection:bg-emerald-100">
      <header className="bg-white border-b sticky top-0 z-50 px-6 py-5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-600 w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
            <i className="fas fa-leaf text-white"></i>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-emerald-950">EcoStyle</h1>
            <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Warden Active</p>
          </div>
        </div>
        {profile && (
          <button 
            onClick={() => setView('onboarding')}
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
          >
            <i className="fas fa-user-circle text-xl"></i>
          </button>
        )}
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-4">
        {renderView()}
      </main>

      {profile && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 flex justify-around items-center py-4 px-6 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-50">
          <button onClick={() => setView('dashboard')} className={`flex flex-col items-center gap-1 transition-all ${view === 'dashboard' ? 'text-emerald-600 scale-110' : 'text-gray-400 hover:text-gray-600'}`}>
            <i className="fas fa-chart-simple text-xl"></i>
            <span className="text-[9px] font-black uppercase tracking-tighter">Insights</span>
          </button>
          <button onClick={() => setView('wardrobe')} className={`flex flex-col items-center gap-1 transition-all ${view === 'wardrobe' ? 'text-emerald-600 scale-110' : 'text-gray-400 hover:text-gray-600'}`}>
            <i className="fas fa-layer-group text-xl"></i>
            <span className="text-[9px] font-black uppercase tracking-tighter">Closet</span>
          </button>
          <div className="relative -mt-10">
            <button 
              onClick={() => setView('swipe')} 
              className={`w-14 h-14 rounded-full flex items-center justify-center shadow-xl transition-all ${view === 'swipe' ? 'bg-emerald-600 text-white rotate-12 scale-110' : 'bg-white text-emerald-600 hover:bg-emerald-50'}`}
            >
              <i className="fas fa-wand-sparkles text-2xl"></i>
            </button>
          </div>
          <button onClick={() => setView('chat')} className={`flex flex-col items-center gap-1 transition-all ${view === 'chat' ? 'text-emerald-600 scale-110' : 'text-gray-400 hover:text-gray-600'}`}>
            <i className="fas fa-robot text-xl"></i>
            <span className="text-[9px] font-black uppercase tracking-tighter">Guard</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
