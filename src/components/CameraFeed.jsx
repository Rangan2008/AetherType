import React from 'react';

const CameraFeed = React.forwardRef(({ width = 1280, height = 720 }, ref) => {
  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none opacity-20 object-cover blur-[2px]">
      <video
        ref={ref}
        className="w-full h-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
        playsInline
        autoPlay
        muted
      />
    </div>
  );
});

CameraFeed.displayName = 'CameraFeed';
export default CameraFeed;
