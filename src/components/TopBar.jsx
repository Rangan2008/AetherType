import React, { useEffect } from 'react';
import { gestureEngine } from '../utils/gestureEngine';
import { Mic, Delete, XCircle, Settings } from 'lucide-react';

const TopBar = ({ cursorRef, onSpeak, onClear, onBackspace, onSettings }) => {
  const buttons = [
    { id: 'speak', label: 'SPEAK', icon: Mic, action: onSpeak },
    { id: 'clear', label: 'CLEAR', icon: XCircle, action: onClear },
    { id: 'backspace', label: 'BACKSPACE', icon: Delete, action: onBackspace },
    { id: 'settings', label: 'SETTINGS', icon: Settings, action: onSettings }
  ];

  useEffect(() => {
    let animationFrameId;

    const renderLoop = () => {
      const { x, y } = cursorRef.current;
      const now = performance.now();

      buttons.forEach(btn => {
        const btnEl = document.getElementById(`top-btn-${btn.id}`);
        const ringEl = document.getElementById(`top-btn-progress-${btn.id}`);
        
        if (btnEl && ringEl) {
          const rect = btnEl.getBoundingClientRect();
          const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
          
          const result = gestureEngine.checkHoverHover(`top-btn-${btn.id}`, isHovered, now);
          
          if (isHovered) {
            btnEl.classList.add('bg-cyan-500/20', 'border-cyan-400', 'shadow-[0_0_15px_rgba(0,240,255,0.4)]');
            ringEl.style.opacity = '1';
            
            const offset = 160 - (result.progress * 160); // 160 peri circle
            ringEl.querySelector('circle').style.strokeDashoffset = offset;

            if (result.isSelected) {
              btn.action();
              ringEl.querySelector('circle').style.strokeDashoffset = 160;
            }
          } else {
            btnEl.classList.remove('bg-cyan-500/20', 'border-cyan-400', 'shadow-[0_0_15px_rgba(0,240,255,0.4)]');
            ringEl.style.opacity = '0';
            ringEl.querySelector('circle').style.strokeDashoffset = 160;
          }
        }
      });

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef, onSpeak, onClear, onBackspace, onSettings]);

  return (
    <div className="fixed top-0 left-0 right-0 h-28 z-50 px-8 flex items-center justify-between glass-panel border-t-0 border-l-0 border-r-0 border-b border-cyan-500/20 bg-black/40">
      
      {/* Left side Status */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-cyan-400 text-xs font-mono tracking-widest uppercase">Gesture Mode: Active</span>
        </div>
        <div className="flex items-center gap-2 text-white/50 text-[10px] font-mono tracking-widest uppercase ml-4">
          Camera: ON
        </div>
      </div>

      {/* Center Title */}
      <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
        <h1 className="text-3xl font-black tracking-[0.3em] text-white neon-text">AETHERTYPE</h1>
        <h2 className="text-[10px] text-cyan-300/80 font-mono tracking-[0.4em] uppercase mt-1">Gesture-Based Text Input</h2>
      </div>

      {/* Right side Buttons */}
      <div className="flex items-center gap-6">
        {buttons.map(btn => {
          const Icon = btn.icon;
          return (
            <div
              id={`top-btn-${btn.id}`}
              key={btn.id}
              className="relative w-16 h-16 flex flex-col justify-center items-center rounded-full border border-cyan-500/10 cursor-pointer transition-all duration-300 bg-white/5"
            >
              <Icon size={20} className="text-cyan-300 mb-1" />
              <span className="text-[8px] font-mono mt-1 text-cyan-100 uppercase font-semibold">{btn.label}</span>
              
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none opacity-0" id={`top-btn-progress-${btn.id}`}>
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#00f0ff"
                  strokeWidth="2"
                  strokeDasharray="160"
                  strokeDashoffset="160"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TopBar;
