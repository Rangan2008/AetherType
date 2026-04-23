import React from 'react';
import WordSuggestions from './WordSuggestions';

const TextDisplay = ({ text, cursorRef, onSelectWord, settings }) => {
  return (
    <div className="fixed top-36 left-0 right-0 z-40 px-4 sm:px-8 lg:px-14">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="relative w-full lg:w-auto lg:max-w-[60%]">
          <div className="w-full lg:min-w-[520px] lg:max-w-[860px] min-h-[100px] glass-panel rounded-lg p-6 sm:p-8 flex flex-col justify-center relative overflow-hidden backdrop-blur-2xl border-cyan-500/30">
          
            {/* Tech decorative corners */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-400 opacity-60" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-400 opacity-60" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-400 opacity-60" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-400 opacity-60" />

            {/* Scanline background */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                 style={{ backgroundImage: 'linear-gradient(transparent 50%, rgba(0, 240, 255, 0.1) 50%)', backgroundSize: '100% 4px' }} />

            {/* Text rendering */}
            <p className="text-2xl sm:text-3xl lg:text-4xl font-mono tracking-[0.2em] text-white neon-text text-left break-words w-full z-10 font-bold leading-relaxed">
              {text}
              <span className="inline-block w-6 h-8 ml-2 bg-cyan-400 animate-pulse align-text-bottom shadow-[0_0_15px_#00f0ff]" />
            </p>

            {/* HUD Subtitle */}
            <div className="absolute bottom-2 left-6 text-[10px] font-mono tracking-widest text-cyan-500/70 uppercase">
              [ NEURAL INPUT BUFFER ]
            </div>
          </div>
        </div>

        {/* Word suggestions panel on the right side */}
        {(!settings || settings.predictiveText !== false) && (
          <div className="lg:w-[40%] flex justify-start lg:justify-end">
            <WordSuggestions cursorRef={cursorRef} currentText={text} onSelectWord={onSelectWord} />
          </div>
        )}
      </div>
    </div>
  );
};

export default TextDisplay;
