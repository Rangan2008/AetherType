import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const Cursor = ({ cursorRef }) => {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    let animationFrameId;

    const renderLoop = () => {
      const { x, y } = cursorRef.current;
      
      // We only update the DOM directly via ref to avoid state re-renders
      if (outerRef.current && innerRef.current) {
        outerRef.current.style.transform = `translate(${x}px, ${y}px)`;
        innerRef.current.style.transform = `translate(${x}px, ${y}px)`;
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef]);

  return (
    <>
      {/* Outer Glow / Trail */}
      <div 
        ref={outerRef}
        className="fixed top-0 left-0 w-16 h-16 rounded-full pointer-events-none z-[100] transition-transform duration-75 ease-out"
        style={{ 
          marginLeft: '-32px', 
          marginTop: '-32px',
          background: 'radial-gradient(circle, rgba(0,240,255,0.3) 0%, rgba(0,240,255,0) 70%)',
          border: '1px solid rgba(0,240,255,0.2)',
          boxShadow: '0 0 20px rgba(0,240,255,0.2)'
        }}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-cyan-400" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-cyan-400" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-0.5 bg-cyan-400" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-0.5 bg-cyan-400" />
      </div>
      {/* Inner Core */}
      <div 
        ref={innerRef}
        className="fixed top-0 left-0 w-3 h-3 rounded-full bg-white pointer-events-none z-[101] shadow-[0_0_15px_rgba(0,240,255,1),_0_0_5px_#fff]"
        style={{ 
          marginLeft: '-6px', 
          marginTop: '-6px' 
        }}
      />
    </>
  );
};

export default Cursor;
