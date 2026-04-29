import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="h-screen w-full bg-[#050505] text-[#e0e0e0] font-sans flex flex-col overflow-hidden border-4 border-[#1a1a1a]">
      {/* Header */}
      <div className="h-16 border-b border-[#333] flex items-center justify-between px-8 bg-[#0a0a0a] flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-cyan-500 rounded-sm shadow-[0_0_15px_rgba(6,182,212,0.6)]"></div>
          <h1 className="text-xl font-black tracking-tighter uppercase text-cyan-400">Neon Pulse</h1>
          <span className="text-[10px] bg-cyan-900 text-cyan-300 px-2 py-0.5 rounded border border-cyan-700 font-mono uppercase">System Active</span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r border-[#222] bg-[#080808] flex flex-col overflow-hidden h-full flex-shrink-0">
          <MusicPlayer />
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col items-center justify-center border-l border-[#1a1a1a] bg-[#050505] relative overflow-hidden" style={{ backgroundImage: 'radial-gradient(circle at center, #111 0%, #050505 100%)' }}>
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          
          <div className="relative z-10 w-full h-full flex items-center justify-center p-8 overflow-y-auto">
            <SnakeGame />
          </div>
        </main>
      </div>
    </div>
  );
}
