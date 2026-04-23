import React, { useEffect } from 'react';
import { gestureEngine } from '../utils/gestureEngine';
import { getSuggestions } from '../utils/words';

const WordSuggestions = ({ cursorRef, currentText, onSelectWord }) => {
  const suggestions = getSuggestions(currentText);

  useEffect(() => {
    if (suggestions.length === 0) return;
    
    let animationFrameId;
    const renderLoop = () => {
      const { x, y } = cursorRef.current;
      const now = performance.now();

      suggestions.forEach((word, index) => {
        const btnId = `sugg-${index}`;
        const btnEl = document.getElementById(btnId);
        const ringEl = document.getElementById(`sugg-progress-${index}`);
        
        if (btnEl && ringEl) {
          const rect = btnEl.getBoundingClientRect();
          const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
          
          const result = gestureEngine.checkHoverHover(btnId, isHovered, now);
          
          if (isHovered) {
            btnEl.classList.add('bg-cyan-500/20', 'border-cyan-400');
            ringEl.style.opacity = '1';
            
            // Perim approx 300 for these buttons
            const offset = 300 - (result.progress * 300);
            ringEl.querySelector('rect').style.strokeDashoffset = offset;

            if (result.isSelected) {
              onSelectWord(word);
              ringEl.querySelector('rect').style.strokeDashoffset = 300;
            }
          } else {
            btnEl.classList.remove('bg-cyan-500/20', 'border-cyan-400');
            ringEl.style.opacity = '0';
            ringEl.querySelector('rect').style.strokeDashoffset = 300;
          }
        }
      });

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef, suggestions, onSelectWord]);

  if (suggestions.length === 0) return null;

  return (
    <div className="w-full max-w-[650px] pointer-events-none z-40">
      <div className="text-cyan-400/80 text-[10px] uppercase font-mono tracking-widest text-left lg:text-right mb-2">Suggestions</div>
      <div className="flex flex-wrap lg:flex-nowrap gap-3 justify-start lg:justify-end">
        {suggestions.map((word, i) => {
          const isBestMatch = i === 0;
          return (
            <div
              id={`sugg-${i}`}
              key={i}
              className={`relative min-w-[120px] px-4 py-3 rounded-lg border glass-panel font-mono text-sm tracking-widest text-center transition-all duration-300 ${
                isBestMatch 
                  ? 'border-cyan-400 text-white shadow-[0_0_15px_rgba(0,240,255,0.3)] bg-cyan-500/10' 
                  : 'border-cyan-500/20 text-white/80'
              }`}
            >
              {word}
              {isBestMatch && (
                <div className="absolute top-1 right-2 text-[8px] text-cyan-300">★</div>
              )}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-0 transition-opacity" id={`sugg-progress-${i}`}>
                <rect
                  width="100%"
                  height="100%"
                  rx="8"
                  fill="none"
                  stroke="#00f0ff"
                  strokeWidth="3"
                  strokeDasharray="300"
                  strokeDashoffset="300"
                />
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WordSuggestions;
