import React from 'react';
import { HISTORICAL_ERAS } from '../constants';
import { HistoricalEra } from '../types';
import { Check } from 'lucide-react';

interface EraSelectorProps {
  onSelect: (era: HistoricalEra) => void;
  selectedEraId?: string | undefined;
}

const EraSelector: React.FC<EraSelectorProps> = ({ onSelect, selectedEraId }) => {
  return (
    <div className="w-full max-w-6xl mx-auto">
      <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
        Choose Your Destination
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
        {HISTORICAL_ERAS.map((era, index) => {
          const isSelected = selectedEraId === era.id;
          
          return (
            <button
              key={era.id}
              onClick={() => onSelect(era)}
              style={{ 
                  animationDelay: `${index * 50}ms`,
                  animationFillMode: 'both' 
              }}
              className={`
                relative group overflow-hidden rounded-2xl p-6 text-left transition-all duration-300
                animate-fade-in-up
                ${isSelected 
                    ? `bg-gradient-to-br ${era.color} ring-2 ring-white/60 shadow-[0_0_20px_rgba(255,255,255,0.2)] scale-[1.02]` 
                    : `bg-gradient-to-br ${era.color} bg-opacity-20 hover:scale-[1.02] border border-white/10 hover:border-white/30 hover:shadow-lg`
                }
              `}
            >
              {/* Dark overlay that lightens on hover */}
              <div className={`absolute inset-0 transition-colors duration-300 ${isSelected ? 'bg-black/20' : 'bg-black/40 group-hover:bg-black/20'}`} />
              
              {/* Selection Indicator */}
              {isSelected && (
                  <div className="absolute top-4 right-4 bg-white text-black rounded-full p-1 shadow-lg z-20 animate-fade-in">
                      <Check size={14} strokeWidth={3} />
                  </div>
              )}
              
              <div className="relative z-10 flex flex-col h-full justify-between min-h-[140px]">
                <div className="text-4xl mb-4 filter drop-shadow-md transform group-hover:scale-110 transition-transform duration-300 origin-left">{era.icon}</div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1 shadow-black drop-shadow-md group-hover:text-cyan-200 transition-colors">{era.name}</h3>
                  <p className="text-white/80 text-sm group-hover:text-white transition-colors">{era.description}</p>
                </div>
              </div>
              
              {/* Shine effect */}
              <div className="absolute -inset-full top-0 block h-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine left-[-100%]" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default EraSelector;