
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { STYLE_CATEGORIES, COLORS } from '../constants';

interface ProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
}

const ProfileSetup: React.FC<ProfileSetupProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);

  const toggleStyle = (style: string) => {
    setSelectedStyles(prev => prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]);
  };

  const toggleColor = (color: string) => {
    setSelectedColors(prev => prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]);
  };

  const isValid = name.trim() && selectedStyles.length > 0 && selectedColors.length > 0;

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 animate-fadeIn">
      <h2 className="text-3xl font-extrabold text-emerald-900 mb-2">Welcome to EcoStyle</h2>
      <p className="text-gray-500 mb-8">Tell us your aesthetic so we can help reduce your closet waste.</p>

      <div className="space-y-8">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">What's your name?</label>
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            placeholder="e.g. Alex"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Pick your styles</label>
          <div className="flex flex-wrap gap-2">
            {STYLE_CATEGORIES.map(style => (
              <button
                key={style}
                onClick={() => toggleStyle(style)}
                className={`px-4 py-2 rounded-full border text-sm transition-all ${
                  selectedStyles.includes(style) 
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' 
                    : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Favorite palette</label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map(color => (
              <button
                key={color}
                onClick={() => toggleColor(color)}
                className={`px-4 py-2 rounded-full border text-sm transition-all ${
                  selectedColors.includes(color) 
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-md' 
                    : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-300'
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>

        <button
          disabled={!isValid}
          onClick={() => onComplete({ name, preferredStyles: selectedStyles, preferredColors: selectedColors })}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all ${
            isValid ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          Let's Go
        </button>
      </div>
    </div>
  );
};

export default ProfileSetup;
