import React, { useEffect } from 'react';
import { gestureEngine } from '../utils/gestureEngine';
import { Settings2, Volume2, Wand2, Orbit } from 'lucide-react';

const SettingsModal = ({ cursorRef, onClose, settings, onToggle }) => {
  const options = [
    { id: 'opt-sound', label: 'Audio Feedback', icon: Volume2, key: 'sound' },
    { id: 'opt-autocorrect', label: 'Auto-Correct', icon: Wand2, key: 'autoCorrect' },
    { id: 'opt-predict', label: 'Smart Predictions', icon: Orbit, key: 'predictiveText' }
  ];

  useEffect(() => {
    let animationFrameId;

    const renderLoop = () => {
      const { x, y } = cursorRef.current;
      const now = performance.now();

      // Check toggles
      options.forEach(opt => {
        const btnEl = document.getElementById(opt.id);
        const ringEl = document.getElementById(`${opt.id}-progress`);
        
        if (btnEl && ringEl) {
          const rect = btnEl.getBoundingClientRect();
          const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
          
          const result = gestureEngine.checkHoverHover(opt.id, isHovered, now);
          
          if (isHovered) {
            btnEl.classList.add('bg-cyan-500/20', 'border-cyan-400');
            ringEl.style.opacity = '1';
            
            const offset = 100 - (result.progress * 100);
            ringEl.querySelector('rect').style.strokeDashoffset = offset;

            if (result.isSelected) {
              onToggle(opt.key);
              ringEl.querySelector('rect').style.strokeDashoffset = 100;
            }
          } else {
            btnEl.classList.remove('bg-cyan-500/20', 'border-cyan-400');
            ringEl.style.opacity = '0';
            ringEl.querySelector('rect').style.strokeDashoffset = 100;
          }
        }
      });

      // Check close button
      const closeBtn = document.getElementById('settings-close');
      const closeRing = document.getElementById('settings-close-progress');
      if (closeBtn && closeRing) {
        const rect = closeBtn.getBoundingClientRect();
        const isHovered = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
        
        const result = gestureEngine.checkHoverHover('settings-close', isHovered, now);
        
        if (isHovered) {
          closeBtn.classList.add('bg-red-500/30', 'text-white');
          closeRing.style.opacity = '1';
          const offset = 80 - (result.progress * 80);
          closeRing.querySelector('rect').style.strokeDashoffset = offset;
          
          if (result.isSelected) {
            onClose();
            closeRing.querySelector('rect').style.strokeDashoffset = 80;
          }
        } else {
          closeBtn.classList.remove('bg-red-500/30', 'text-white');
          closeRing.style.opacity = '0';
          closeRing.querySelector('rect').style.strokeDashoffset = 80;
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef, onToggle, onClose, options]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md">
      <div className="w-[500px] glass-panel border border-cyan-500/40 rounded-2xl p-8 relative shadow-[0_0_50px_rgba(0,240,255,0.15)] flex flex-col gap-6">
        
        <div className="flex items-center gap-3 border-b border-cyan-500/20 pb-4">
          <Settings2 className="text-cyan-400" />
          <h2 className="text-2xl font-mono tracking-widest text-white neon-text uppercase">System Config</h2>
        </div>

        <div className="flex flex-col gap-4">
          {options.map((opt) => {
            const Icon = opt.icon;
            const isOn = settings[opt.key];
            return (
              <div 
                id={opt.id}
                key={opt.key} 
                className="relative flex items-center justify-between p-4 rounded-xl border border-cyan-500/10 transition-colors duration-300"
              >
                <div className="flex items-center gap-4">
                  <Icon className={isOn ? "text-cyan-300" : "text-white/30"} size={20} />
                  <span className="font-mono text-sm tracking-wider text-white/90">{opt.label}</span>
                </div>
                
                {/* Visual Fake Switch */}
                <div className={`w-12 h-6 rounded-full flex items-center px-1 transition-colors duration-300 ${isOn ? 'bg-cyan-500' : 'bg-gray-700'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-300 ${isOn ? 'translate-x-6' : 'translate-x-0'}`} />
                </div>

                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-0" id={`${opt.id}-progress`}>
                  <rect
                    width="100%"
                    height="100%"
                    rx="12"
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth="3"
                    strokeDasharray="100"
                    strokeDashoffset="100"
                  />
                </svg>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center mt-4">
          <div 
            id="settings-close"
            className="relative px-8 py-3 rounded-lg border border-red-500/40 text-red-400 font-mono tracking-widest text-sm uppercase transition-colors"
          >
            Close Menu
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-0" id="settings-close-progress">
              <rect
                width="100%"
                height="100%"
                rx="8"
                fill="none"
                stroke="#ff4444"
                strokeWidth="3"
                strokeDasharray="80"
                strokeDashoffset="80"
              />
            </svg>
          </div>
        </div>

      </div>
    </div>
  );
}

export default SettingsModal;
