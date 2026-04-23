import React from 'react';

const CameraFeedPanel = React.forwardRef(({ isReady }, ref) => {
  return (
    <div className="fixed bottom-12 left-12 w-[320px] h-[240px] z-50 flex flex-col">
      {/* Panel header */}
      <div className="flex justify-between items-center mb-2 px-2">
        <div className="text-xs font-mono text-cyan-400 tracking-widest uppercase flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          Camera Feed
        </div>
        <div className="text-[9px] font-mono text-cyan-500/70 border border-cyan-500/30 px-2 py-0.5 rounded">
          INDEX FINGER ACTIVE
        </div>
      </div>
      
      {/* Panel body */}
      <div className="flex-1 relative rounded-xl border border-cyan-500/20 bg-black/40 overflow-hidden">
        {/* Decorative corner markers overlay */}
        <div className="absolute top-2 left-2 w-2 h-2 border-t border-l border-cyan-400 opacity-60 z-10" />
        <div className="absolute top-2 right-2 w-2 h-2 border-t border-r border-cyan-400 opacity-60 z-10" />
        <div className="absolute bottom-2 left-2 w-2 h-2 border-b border-l border-cyan-400 opacity-60 z-10" />
        <div className="absolute bottom-2 right-2 w-2 h-2 border-b border-r border-cyan-400 opacity-60 z-10" />
        
        {/* We reuse the original CameraFeed but resize it to fit perfectly inside this container. 
            Note: original CameraFeed uses "fixed inset-0". We must override to absolute or relative. */}
        <div className="absolute inset-0 z-0">
           <video
             ref={ref}
             className="w-full h-full object-cover filter contrast-125"
             style={{ transform: 'scaleX(-1)' }}
             playsInline
             autoPlay
             muted
           />
           {/* Grid overlay */}
           <div className="absolute inset-0 pointer-events-none opacity-20" 
                style={{ backgroundImage: 'linear-gradient(rgba(0, 240, 255, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.2) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        </div>

        {!isReady && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
             <div className="text-xs font-mono text-cyan-500 animate-pulse">AWAITING SIGNAL...</div>
          </div>
        )}
      </div>
    </div>
  );
});

CameraFeedPanel.displayName = 'CameraFeedPanel';
export default CameraFeedPanel;
