
import React, { useState, useEffect } from 'react';
import { ClothingItem, UserProfile, WardrobeAnalysis } from '../types';
import { analyzeWardrobeItem, getUpcyclingGuide } from '../services/geminiService';

interface SwipeInterfaceProps {
  wardrobe: ClothingItem[];
  profile: UserProfile;
  onAction: (id: string, status: ClothingItem['status']) => void;
  onUndo: () => void;
  historyCount: number;
}

const SwipeInterface: React.FC<SwipeInterfaceProps> = ({ wardrobe, profile, onAction, onUndo, historyCount }) => {
  const itemsToReview = wardrobe.filter(i => i.status === 'active' && !i.isReserved);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [analysis, setAnalysis] = useState<WardrobeAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [upcycleGuide, setUpcycleGuide] = useState<any>(null);

  const currentItem = itemsToReview[currentIndex];

  useEffect(() => {
    if (currentItem) {
      handleAnalyze(currentItem);
      setUpcycleGuide(null);
    }
  }, [currentItem]);

  const handleAnalyze = async (item: ClothingItem) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeWardrobeItem(item, profile);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpcycleAction = async (item: ClothingItem) => {
    setIsAnalyzing(true);
    try {
      const guide = await getUpcyclingGuide(item, profile);
      setUpcycleGuide(guide);
      onAction(item.id, 'restyle');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (itemsToReview.length === 0 || currentIndex >= itemsToReview.length) {
    return (
      <div className="text-center py-20 px-6 space-y-6">
        <div className="bg-emerald-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto text-emerald-600">
          <i className="fas fa-check-circle text-4xl"></i>
        </div>
        <h2 className="text-2xl font-bold text-emerald-900">Wardrobe Cleansed</h2>
        <p className="text-gray-500">No more items needing immediate review. Your closet is looking sustainable!</p>
        <button 
          onClick={() => setCurrentIndex(0)}
          className="text-emerald-600 font-bold hover:underline"
        >
          Review again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex flex-col items-center animate-fadeIn relative pb-20">
      <div className="w-full flex justify-between items-center mb-2">
        <h2 className="text-2xl font-bold text-gray-900">Decision Time</h2>
        {historyCount > 0 && (
          <button 
            onClick={onUndo}
            className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-white shadow-sm px-4 py-2 rounded-xl border border-emerald-100"
          >
            <i className="fas fa-undo"></i> Undo
          </button>
        )}
      </div>

      <div className="w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden relative">
        <div className="aspect-[3/4] bg-gray-50 flex flex-col items-center justify-center p-8 relative">
          <div className="bg-white w-24 h-24 rounded-3xl flex items-center justify-center shadow-inner mb-4">
             <i className="fas fa-tshirt text-5xl text-gray-200"></i>
          </div>
          <h3 className="text-2xl font-black text-gray-900 text-center">{currentItem.name}</h3>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">{currentItem.category} • {currentItem.color}</p>
          
          <div className="absolute top-6 left-6 flex gap-2">
            <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold border border-emerald-100">WORN {currentItem.wearCount}x</span>
          </div>

          <div className="mt-8 w-full">
            {isAnalyzing ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-3 bg-gray-200 rounded-full w-full"></div>
                <div className="h-3 bg-gray-200 rounded-full w-5/6"></div>
              </div>
            ) : analysis ? (
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                 <p className="text-[10px] font-black text-gray-400 uppercase mb-2 tracking-tighter">The Warden's Take</p>
                 <p className="text-sm text-gray-700 leading-relaxed italic">"{analysis.reason}"</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="p-4 grid grid-cols-3 gap-2 bg-white">
           <button 
             onClick={() => { onAction(currentItem.id, 'donated'); setCurrentIndex(prev => prev + 1); }}
             className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-rose-50 group transition-colors"
           >
             <div className="w-12 h-12 rounded-full border-2 border-rose-500 flex items-center justify-center text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-all shadow-sm">
               <i className="fas fa-times"></i>
             </div>
             <span className="text-[10px] font-black uppercase text-rose-600">Reject/Donate</span>
           </button>

           <button 
             onClick={() => { onAction(currentItem.id, 'reserved'); setCurrentIndex(prev => prev + 1); }}
             className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-amber-50 group transition-colors"
           >
             <div className="w-12 h-12 rounded-full border-2 border-amber-500 flex items-center justify-center text-amber-500 group-hover:bg-amber-500 group-hover:text-white transition-all shadow-sm">
               <i className="fas fa-arrow-down"></i>
             </div>
             <span className="text-[10px] font-black uppercase text-amber-600">Reserve</span>
           </button>

           <button 
             onClick={() => handleUpcycleAction(currentItem)}
             className="flex flex-col items-center gap-2 p-4 rounded-2xl hover:bg-emerald-50 group transition-colors"
           >
             <div className="w-12 h-12 rounded-full border-2 border-emerald-600 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-sm">
               <i className="fas fa-check"></i>
             </div>
             <span className="text-[10px] font-black uppercase text-emerald-600">Accept/Restyle</span>
           </button>
        </div>
      </div>

      {upcycleGuide && (
        <div className="w-full bg-emerald-900 text-white p-8 rounded-[2.5rem] shadow-2xl animate-slideUp mt-4 border border-emerald-800">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-2xl font-black">Transform It</h4>
              <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest">{upcycleGuide.title}</p>
            </div>
            <button onClick={() => setUpcycleGuide(null)} className="w-10 h-10 rounded-full bg-emerald-800 flex items-center justify-center">
               <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="space-y-6">
            <div className="inline-block bg-emerald-800 px-4 py-1.5 rounded-full text-[10px] font-black uppercase border border-emerald-700 text-emerald-300">
              Difficulty: {upcycleGuide.difficulty}
            </div>
            <ul className="space-y-4">
              {upcycleGuide.steps.map((step: string, i: number) => (
                <li key={i} className="flex gap-4 text-sm text-emerald-50 leading-relaxed items-start">
                  <span className="bg-emerald-400 text-emerald-950 w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] font-black">{i + 1}</span>
                  {step}
                </li>
              ))}
            </ul>
            <button 
              onClick={() => { setUpcycleGuide(null); setCurrentIndex(prev => prev + 1); }}
              className="w-full py-4 bg-emerald-400 text-emerald-950 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg mt-4 hover:scale-105 transition-transform"
            >
              Done! This fits my style now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SwipeInterface;
