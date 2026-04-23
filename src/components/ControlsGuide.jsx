import React from 'react';

const ControlsGuide = () => {
  const instructions = [
    { label: "Move Cursor", action: "Index Finger" },
    { label: "Select Character", action: "Hover 800ms" },
    { label: "Space", action: "Hover SPACE bar" },
    { label: "Backspace", action: "Hover BACKSPACE icon" },
    { label: "Speak text", action: "Hover SPEAK icon" }
  ];

  return (
    <div className="fixed right-12 bottom-12 w-[300px] z-40">
      <div className="glass-panel border-cyan-500/20 rounded-xl p-6 relative overflow-hidden">
        {/* Subtle scanline */}
        <div className="absolute inset-0 opacity-10 pointer-events-none"
             style={{ backgroundImage: 'linear-gradient(transparent 50%, rgba(0, 240, 255, 0.4) 50%)', backgroundSize: '100% 4px' }} />

        <div className="text-sm font-mono text-cyan-400 font-bold tracking-widest uppercase mb-4 border-b border-cyan-500/30 pb-2">
          Controls Guide
        </div>

        <div className="flex flex-col gap-3">
          {instructions.map((inst, i) => (
            <div key={i} className="flex justify-between items-center text-xs font-mono">
              <span className="text-white/70">{inst.label}</span>
              <span className="text-cyan-300 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20">
                {inst.action}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ControlsGuide;
