import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('CHAOS');

  const toggleState = () => {
    setAppState(prev => prev === 'CHAOS' ? 'FORMED' : 'CHAOS');
  };

  return (
    <div className="relative w-full h-screen bg-black">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Scene appState={appState} />
      </div>

      {/* UI Overlay */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-8 md:p-12">
        
        {/* Header */}
        <header className="flex justify-between items-start pointer-events-auto">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-6xl font-serif text-gold-DEFAULT drop-shadow-[0_0_10px_rgba(212,175,55,0.5)] tracking-wide">
              OPULENCE
            </h1>
            <div className="h-[2px] w-24 bg-gradient-to-r from-gold-500 to-transparent"></div>
            <p className="text-emerald-100/60 font-serif italic text-lg">
              The Golden Pine Collection
            </p>
          </div>
        </header>

        {/* Controls */}
        <div className="flex flex-col items-center justify-center space-y-8 pointer-events-auto">
           <button 
             onClick={toggleState}
             className={`
                group relative px-8 py-4 bg-emerald-900/80 backdrop-blur-md 
                border border-gold-600/50 text-gold-400 font-serif text-xl tracking-widest
                transition-all duration-700 ease-out overflow-hidden
                hover:border-gold-400 hover:text-white hover:bg-emerald-800
                shadow-[0_0_30px_rgba(6,78,59,0.5)]
             `}
           >
             <span className="relative z-10 flex items-center gap-4">
               {appState === 'CHAOS' ? 'ASSEMBLE' : 'RELEASE'}
               <span className={`h-2 w-2 rounded-full ${appState === 'FORMED' ? 'bg-green-400 shadow-[0_0_10px_#4ade80]' : 'bg-red-400 shadow-[0_0_10px_#f87171]'} transition-colors duration-500`}></span>
             </span>
             {/* Shine effect */}
             <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-gold-500/20 to-transparent"></div>
           </button>
        </div>

        {/* Footer / Dedication */}
        <footer className="text-right space-y-1 pointer-events-auto">
            <p className="text-gold-200/40 text-sm font-sans tracking-[0.2em] uppercase">
                Interactive Sculpture
            </p>
            <div className="text-3xl md:text-4xl font-serif text-transparent bg-clip-text bg-gradient-to-r from-gold-300 via-gold-100 to-gold-400 drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                For Gigig
            </div>
        </footer>
      </div>
      
      {/* Decorative Borders */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none border-[12px] border-emerald-950/30 mix-blend-overlay z-20"></div>
      <div className="absolute top-4 left-4 right-4 bottom-4 pointer-events-none border border-gold-500/10 z-20"></div>
    </div>
  );
};

export default App;