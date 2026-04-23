import React, { useEffect, useRef } from 'react';
import { gestureEngine } from '../utils/gestureEngine';

const LOWER_CHARACTERS = [
  ...'abcdefghijklmnopqrstuvwxyz'.split(''),
  ...'0123456789'.split('')
];
const UPPER_CHARACTERS = [
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  ...'0123456789'.split('')
];

const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

const describeArc = (x, y, innerRadius, outerRadius, startAngle, endAngle) => {
  const startIn = polarToCartesian(x, y, innerRadius, endAngle);
  const endIn = polarToCartesian(x, y, innerRadius, startAngle);
  const startOut = polarToCartesian(x, y, outerRadius, endAngle);
  const endOut = polarToCartesian(x, y, outerRadius, startAngle);

  const arcSweep = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    "M", startOut.x, startOut.y,
    "A", outerRadius, outerRadius, 0, arcSweep, 0, endOut.x, endOut.y,
    "L", endIn.x, endIn.y,
    "A", innerRadius, innerRadius, 0, arcSweep, 1, startIn.x, startIn.y,
    "Z"
  ].join(" ");
};

const SHIFT_ANGLE = 5; // Offset to start A exactly at the top center

const DialSegment = ({ char, index, total }) => {
  const segmentAngle = 360 / total;
  // Create a 1 degree gap between segments
  const startAngle = index * segmentAngle - SHIFT_ANGLE + 0.5;
  const endAngle = (index + 1) * segmentAngle - SHIFT_ANGLE - 0.5;

  const innerRadius = 140;
  const outerRadius = 240;
  const cx = 260;
  const cy = 260;

  const pathD = describeArc(cx, cy, innerRadius, outerRadius, startAngle, endAngle);

  // Character position
  const midAngle = (startAngle + endAngle) / 2;
  const textRadius = 190;
  const textPos = polarToCartesian(cx, cy, textRadius, midAngle);

  return (
    <g id={`segment-group-${char}`}>
      <path
        id={`segment-${char}`}
        d={pathD}
        className="dial-slice"
        fill="rgba(255,255,255,0.02)"
        stroke="rgba(0, 240, 255, 0.1)"
        strokeWidth="1"
      />
      <text
        id={`char-${char}`}
        x={textPos.x}
        y={textPos.y}
        dominantBaseline="middle"
        textAnchor="middle"
        fill="rgba(255,255,255,0.5)"
        fontSize="16"
        fontFamily="monospace"
        fontWeight="bold"
        className="transition-all duration-300 pointer-events-none"
        style={{
          transform: `rotate(${midAngle}deg)`,
          transformOrigin: `${textPos.x}px ${textPos.y}px`
        }}
      >
        {char}
      </text>
      
      {/* Progress ring on top of text */}
      <path
        id={`progress-${char}`}
        d={pathD}
        fill="none"
        stroke="#00f0ff"
        strokeWidth="4"
        strokeDasharray="200"
        strokeDashoffset="200"
        opacity="0"
        style={{ transition: 'opacity 0.2s' }}
      />
    </g>
  );
};

const CircularDial = ({ cursorRef, dialRef, onSelect, isUpperCase }) => {
  const containerRef = useRef(null);
  
  const currentChars = isUpperCase ? UPPER_CHARACTERS : LOWER_CHARACTERS;
  
  // High performance update loop
  useEffect(() => {
    let animationFrameId;

    const renderLoop = () => {
      // physical transform
      const ds = dialRef.current; // { x, y } fixed now
      const cx = cursorRef.current.x;
      const cy = cursorRef.current.y;

      if (containerRef.current && ds.x !== null) {
        // Apply position
        containerRef.current.style.transform = `translate(${ds.x}px, ${ds.y}px)`;

        const dx = cx - ds.x;
        const dy = cy - ds.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Fixed inner and outer bounds
        const innerRadius = 140;
        const outerRadius = 240;
        const isWithinDial = distance >= innerRadius && distance <= outerRadius;

        let activeChar = null;

        if (isWithinDial) {
          let angle = Math.atan2(dy, dx) * (180 / Math.PI);
          angle = (angle + 360) % 360; // Normalize 0-360

          let svgAngle = (angle + 90) % 360;

          const segmentIndex = Math.floor((svgAngle + 5) / 10) % 36;
          activeChar = currentChars[segmentIndex];
        }

        const now = performance.now();

        // Update all segments visually
        for (const char of currentChars) {
          const isHovered = (char === activeChar);
          const result = gestureEngine.checkHoverHover(`dial-${char}`, isHovered, now);
          
          const pathEl = document.getElementById(`segment-${char}`);
          const textEl = document.getElementById(`char-${char}`);
          const progressEl = document.getElementById(`progress-${char}`);
          
          if (pathEl && textEl && progressEl) {
            if (isHovered) {
              pathEl.classList.add('hovered');
              textEl.setAttribute('fill', '#ffffff');
              textEl.style.filter = 'drop-shadow(0 0 5px #00f0ff)';
              
              progressEl.setAttribute('opacity', '1');
              
              // animate dash offset
              const offset = 200 - (result.progress * 200);
              progressEl.setAttribute('stroke-dashoffset', offset);
              
              if (result.isSelected) {
                onSelect(char);
                progressEl.setAttribute('stroke-dashoffset', 200);
              }
            } else {
              pathEl.classList.remove('hovered');
              textEl.setAttribute('fill', 'rgba(255,255,255,0.5)');
              textEl.style.filter = 'none';
              
              progressEl.setAttribute('opacity', '0');
              progressEl.setAttribute('stroke-dashoffset', '200');
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    animationFrameId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [cursorRef, dialRef, onSelect]);

  return (
    <div
      ref={containerRef}
      className="fixed top-0 left-0 w-[520px] h-[520px] pointer-events-none transform-origin-center -ml-[260px] -mt-[260px] z-30"
    >
      {/* Central HUD elements */}
      <div className="absolute inset-0 rounded-full border border-cyan-500/10 glass-panel neo-glow z-10" style={{ transform: 'scale(0.98)' }} />
      <div className="absolute top-[120px] left-[120px] w-[280px] h-[280px] rounded-full border border-cyan-500/20 bg-black/40 backdrop-blur-md shadow-[inset_0_0_30px_rgba(0,240,255,0.1)] flex justify-center items-center z-10">
        <div className="w-16 h-16 rounded-full border border-dashed border-cyan-500/50 flex justify-center items-center animate-[spin_10s_linear_infinite]">
          <div className="w-12 h-12 rounded-full border-t border-cyan-400" />
        </div>
      </div>

      <svg width="520" height="520" className="absolute top-0 left-0 z-20">
        {currentChars.map((char, i) => (
          <DialSegment key={char} char={char} index={i} total={currentChars.length} />
        ))}
      </svg>
    </div>
  );
};

export default CircularDial;
