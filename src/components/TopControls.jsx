import React, { useEffect, useRef } from 'react';
import { gestureEngine } from '../utils/gestureEngine';
import { Mic, Delete, XCircle } from 'lucide-react';

const TopControls = ({ cursorRef, onSpeak, onClear, onBackspace }) => {
  const buttons = [
    { id: 'speak', label: 'SPEAK', icon: Mic, action: onSpeak, activeColor: 'rgba(0, 240, 255, 0.4)' },
    { id: 'backspace', label: 'BACKSPACE', icon: Delete, action: onBackspace, activeColor: 'rgba(255, 180, 0, 0.4)' },
    { id: 'clear', label: 'CLEAR', icon: XCircle, action: onClear, activeColor: 'rgba(255, 60, 60, 0.4)' }
  ];

  useEffect(() => {
    let animationFrameId;

    const renderLoop = () => {
      const { x, y } = cursorRef.current;
      const now = performance.now();

      buttons.forEach(btn => {
        const btnEl = document.getElementById(`btn-${btn.id}`);
        const ringEl = document.getElementById(`btn-progress-${btn.id}`);
        
        if (btnEl && ringEl) {
          const rect = btnEl.getBoundingClientRect();
          // Precise hover collision
          const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
          
          const result = gestureEngine.checkHoverHover(`btn-${btn.id}`, isHovered, now);
          
          if (isHovered) {
            btnEl.style.backgroundColor = btn.activeColor;
            btnEl.classList.add('neon-glow');
            btnEl.style.transform = 'translateY(-2px) scale(1.05)';
            ringEl.style.opacity = '1';
            
            const offset = 188 - (result.progress * 188); // 188 is roughly 60px circle perimeter
            ringEl.querySelector('circle').style.strokeDashoffset = offset;

            if (result.isSelected) {
              btn.action();
              ringEl.querySelector('circle').style.strokeDashoffset = 188;
            }
          } else {
            btnEl.style.backgroundColor = 'rgba(0, 240, 255, 0.05)'; // default
            btnEl.classList.remove('neon-glow');
            btnEl.style.transform = 'none';
            ringEl.style.opacity = '0';
            ringEl.querySelector('circle').style.strokeDashoffset = 188;
          }
        }
      });

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef, onSpeak, onClear, onBackspace]);

  return (
    <div className="fixed top-8 left-0 right-0 flex justify-center z-50 pointer-events-none gap-8">
      {buttons.map(btn => {
        const Icon = btn.icon;
        return (
          <div
            id={`btn-${btn.id}`}
            key={btn.id}
            className="group relative flex flex-col items-center justify-center w-20 h-20 rounded-full glass-button backdrop-blur-xl"
            style={{ transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}
          >
            <Icon size={24} className="text-white opacity-80 group-hover:opacity-100" />
            <span className="text-[9px] font-mono tracking-widest text-cyan-200 mt-1 opacity-70">
              {btn.label}
            </span>

            {/* Circular Progress border SVG overlay */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none opacity-0 transition-opacity" id={`btn-progress-${btn.id}`}>
              <circle
                cx="40"
                cy="40"
                r="30"
                fill="none"
                stroke="#00f0ff"
                strokeWidth="2"
                strokeDasharray="188"
                strokeDashoffset="188"
                strokeLinecap="round"
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

export default TopControls;
