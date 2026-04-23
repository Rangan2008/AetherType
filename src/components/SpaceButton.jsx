import React, { useEffect, useState } from 'react';
import { gestureEngine } from '../utils/gestureEngine';

const SpaceButton = ({ cursorRef, onSpace, isUpperCase, onToggleShift }) => {
  useEffect(() => {
    let animationFrameId;

    const renderLoop = () => {
      const { x, y } = cursorRef.current;
      const now = performance.now();

      // Check SPACE button
      const btnEl = document.getElementById('btn-space');
      const ringEl = document.getElementById('btn-progress-space');
      
      if (btnEl && ringEl) {
        const rect = btnEl.getBoundingClientRect();
        const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        
        const result = gestureEngine.checkHoverHover('btn-space', isHovered, now);
        
        if (isHovered) {
          btnEl.classList.add('bg-cyan-500/20', 'border-cyan-400', 'shadow-[0_0_15px_rgba(0,240,255,0.4)]');
          btnEl.style.transform = 'translateY(-2px) scale(1.02)';
          ringEl.style.opacity = '1';
          
          const offset = 800 - (result.progress * 800);
          ringEl.querySelector('rect').style.strokeDashoffset = offset;

          if (result.isSelected) {
            onSpace();
            ringEl.querySelector('rect').style.strokeDashoffset = 800;
          }
        } else {
          btnEl.classList.remove('bg-cyan-500/20', 'border-cyan-400', 'shadow-[0_0_15px_rgba(0,240,255,0.4)]');
          btnEl.style.transform = 'none';
          ringEl.style.opacity = '0';
          ringEl.querySelector('rect').style.strokeDashoffset = 800;
        }
      }

      // Check SHIFT button
      const shiftBtnEl = document.getElementById('btn-shift');
      const shiftRingEl = document.getElementById('btn-progress-shift');
      
      if (shiftBtnEl && shiftRingEl) {
        const rect = shiftBtnEl.getBoundingClientRect();
        const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        
        const result = gestureEngine.checkHoverHover('btn-shift', isHovered, now);
        
        if (isHovered) {
          shiftBtnEl.classList.add('bg-cyan-500/20', 'border-cyan-400', 'shadow-[0_0_15px_rgba(0,240,255,0.4)]');
          shiftBtnEl.style.transform = 'translateY(-2px) scale(1.02)';
          shiftRingEl.style.opacity = '1';
          
          const offset = 400 - (result.progress * 400); // Smaller perimeter for shift
          shiftRingEl.querySelector('rect').style.strokeDashoffset = offset;

          if (result.isSelected) {
            onToggleShift();
            shiftRingEl.querySelector('rect').style.strokeDashoffset = 400;
          }
        } else {
          shiftBtnEl.classList.remove('bg-cyan-500/20', 'border-cyan-400', 'shadow-[0_0_15px_rgba(0,240,255,0.4)]');
          shiftBtnEl.style.transform = 'none';
          shiftRingEl.style.opacity = '0';
          shiftRingEl.querySelector('rect').style.strokeDashoffset = 400;
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef, onSpace, onToggleShift]);

  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 pointer-events-none flex items-center gap-4">
      
      {/* SHIFT BUTTON */}
      <div
        id="btn-shift"
        className={`relative w-[80px] h-[60px] flex items-center justify-center rounded-3xl glass-panel border transition-all duration-300 ${
          isUpperCase ? 'bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.3)] text-cyan-200' : 'border-cyan-500/30 text-white/50'
        }`}
      >
        <div className="text-[12px] font-mono font-bold tracking-[0.2em]">SHIFT</div>
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-0 transition-opacity" id="btn-progress-shift">
          <rect
            width="100%"
            height="100%"
            rx="30"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="4"
            strokeDasharray="400"
            strokeDashoffset="400"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* SPACE BUTTON */}
      <div
        id="btn-space"
        className="relative w-[300px] h-[60px] flex items-center justify-center rounded-3xl glass-panel border border-cyan-500/30 transition-all duration-300"
      >
        <div className="text-xl font-mono font-bold tracking-[0.5em] text-cyan-200">SPACE</div>
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-0 transition-opacity" id="btn-progress-space">
          <rect
            width="100%"
            height="100%"
            rx="30"
            fill="none"
            stroke="#00f0ff"
            strokeWidth="4"
            strokeDasharray="800"
            strokeDashoffset="800"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

export default SpaceButton;
