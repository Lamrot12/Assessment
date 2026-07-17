import React from 'react';
import { Menu } from 'lucide-react';

export default function Header({ onMenuClick }) {
  return (
    <header 
      id="top-bar"
      className="fixed top-0 right-0 left-0 lg:left-64 h-16 flex justify-between items-center px-4 lg:px-8 z-30 bg-[#0f1524]/60 backdrop-blur-xl border-b border-[#7dd3fc]/10 shadow-[0_0_30px_rgba(125,211,252,0.05)]"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-[#a0b4c4] hover:text-[#7dd3fc]"
        >
          <Menu className="w-6 h-6" />
        </button>
        <span className="text-sm font-medium text-[#e0e8f0]">
          System Status: <span className="text-[#7dd3fc]">Active</span>
        </span>
        <div className="w-8 h-8 rounded-full border border-[#7dd3fc]/20 bg-[#7dd3fc]/10 flex items-center justify-center relative shadow-[0_0_15px_rgba(125,211,252,0.15)]">
          <div className="w-2.5 h-2.5 rounded-full bg-[#7dd3fc] animate-ping absolute"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-[#7dd3fc] relative"></div>
        </div>
      </div>
    </header>
  );
}
