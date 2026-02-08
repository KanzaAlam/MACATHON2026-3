
import React, { useState } from 'react';
import { ClothingItem, UserProfile } from '../types';
import { getShoppingAdvice } from '../services/geminiService';

interface ShoppingAssistantProps {
  wardrobe: ClothingItem[];
  profile: UserProfile;
}

const ShoppingAssistant: React.FC<ShoppingAssistantProps> = ({ wardrobe, profile }) => {
  const [query, setQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: any }[]>([]);

  const handleSend = async () => {
    if (!query.trim()) return;
    
    const userMsg = query;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setQuery('');
    setIsTyping(true);

    try {
      const advice = await getShoppingAdvice(userMsg, wardrobe, profile);
      setMessages(prev => [...prev, { role: 'ai', content: advice }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: { verdict: 'Error', reasoning: "I couldn't analyze that item right now. Please try again." } }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-50 bg-gray-50/50">
        <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
           <i className="fas fa-robot text-emerald-600"></i>
           Shopping Guard
        </h3>
        <p className="text-xs text-gray-500 font-medium">I help you avoid buying clothes you won't wear.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-10 space-y-4">
             <div className="bg-emerald-50 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto text-emerald-600">
               <i className="fas fa-shopping-cart text-2xl"></i>
             </div>
             <p className="text-sm text-gray-400 px-10">Paste a product name or description to see if it fits your wardrobe.</p>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-tr-none' 
                : 'bg-gray-100 text-gray-800 rounded-tl-none'
            }`}>
              {msg.role === 'user' ? (
                <p className="text-sm font-medium">{msg.content as string}</p>
              ) : (
                <div className="space-y-3">
                   <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-emerald-600 shadow-sm border border-emerald-50">
                        {msg.content.score || '??'}
                      </div>
                      <span className="font-bold text-sm uppercase tracking-tighter">{msg.content.verdict}</span>
                   </div>
                   <p className="text-xs leading-relaxed opacity-90">{msg.content.reasoning}</p>
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none animate-pulse flex gap-1">
               <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
               <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
               <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-2">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="I'm looking at a neon blazer..."
          className="flex-1 px-4 py-3 rounded-xl border-none outline-none focus:ring-2 focus:ring-emerald-500 bg-white shadow-inner"
        />
        <button 
          onClick={handleSend}
          className="bg-emerald-600 text-white w-12 h-12 rounded-xl flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
        >
          <i className="fas fa-paper-plane"></i>
        </button>
      </div>
    </div>
  );
};

export default ShoppingAssistant;
