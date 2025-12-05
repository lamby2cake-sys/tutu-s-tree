import React from 'react';
import { useInteraction } from './InteractionContext';

export const Overlay: React.FC = () => {
  const { state } = useInteraction();

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 md:p-12 overflow-hidden">
      
      {/* Header */}
      <header className="text-center mt-4">
        <h2 className="font-serif text-sm md:text-base tracking-[0.3em] text-yellow-500 uppercase opacity-80 mb-2">
          Merry Christmas
        </h2>
        <h1 className="font-serif text-5xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-300 to-yellow-600 drop-shadow-lg" style={{ fontFamily: '"Playfair Display", serif' }}>
          属于tutu的树
        </h1>
      </header>

      {/* Gesture Status Center */}
      <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center transition-opacity duration-500 ${state.gesture === 'open' ? 'opacity-100' : 'opacity-0'}`}>
         <h3 className="text-4xl font-serif text-yellow-100 tracking-widest uppercase drop-shadow-[0_0_15px_rgba(255,215,0,0.8)]">
            爱你
         </h3>
      </div>

      {/* Bottom Text */}
      <div className="text-center mb-4 space-y-2">
        <p className="font-serif text-yellow-200/80 italic text-lg tracking-wide">
          "来自于兰比"
        </p>
        <div className="w-24 h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent mx-auto"></div>
        <p className="text-[10px] text-yellow-700 uppercase tracking-widest font-bold pt-2">
          {state.handDetected ? "Hand Tracking Active" : "Mouse or Gesture Control"}
        </p>
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-12 right-12 hidden md:block text-right">
        {!state.handDetected ? (
            <div className="flex items-center gap-2 text-yellow-500/50 text-xs font-serif italic justify-end">
                <span>drag to rotate</span>
                <div className="w-4 h-4 border border-yellow-500/30 rounded-full animate-pulse"></div>
            </div>
        ) : (
             <div className="text-yellow-500/70 text-xs font-serif italic space-y-1">
                <p>Move hand to rotate view</p>
                <p>Open hand to unleash</p>
                <p>Close hand to restore</p>
            </div>
        )}
      </div>

    </div>
  );
};