import { PointSmoothing, ExponentialSmoothing, AngleSmoothing } from './smoothing';
import { getAngleDelta, clamp, mapRange } from './mathUtils';

// Global state for hover selection system
export const HOVER_DURATION = 800; // ms
export const COOLDOWN_DURATION = 500; // ms

class GestureEngine {
  constructor() {
    // Smoothing instances
    this.cursorSmoother = new PointSmoothing(0.5, 2); // 0.5 alpha, tight 2px threshold for responsiveness
    this.dialPosSmoother = new PointSmoothing(0.2, 5); // 0.2 alpha, slower for dial
    this.rotationSmoother = new ExponentialSmoothing(0.8); // 0.8 alpha, high responsiveness for delta
    this.scaleSmoother = new ExponentialSmoothing(0.4);
    
    // Tilt smoothing
    this.tiltXSmoother = new ExponentialSmoothing(0.2);
    this.tiltYSmoother = new ExponentialSmoothing(0.2);

    // Rotation state
    this.currentDialRotation = 0;
    this.previousHandAngle = null;

    // Hover Selection State
    this.hoverTarget = null; // id of currently hovered element
    this.hoverStartTime = 0;
    this.isOnCooldown = false;
    this.cooldownEndTime = 0;
  }

  processLandmarks(landmarks, screenWidth, screenHeight) {
    if (!landmarks || landmarks.length === 0) return null;

    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexBase = landmarks[5];
    const indexTip = landmarks[8];

    // Increase Sensitivity: 
    // We only require the user to move along the inner 50% of the camera
    // to map to the 100% boundary of the screen overlay.
    // X axis camera margin: 0.25 to 0.75 maps to 1 to 0 (flipped)
    // Y axis camera margin: 0.15 to 0.85 maps to 0 to 1
    const mapX = (x) => {
      const normalized = (x - 0.25) / 0.5; // [-0.5 to 1.5]
      return (1 - normalized) * screenWidth;
    };
    
    const mapY = (y) => {
      const normalized = (y - 0.15) / 0.7; // [-0.2 to 1.2]
      return normalized * screenHeight;
    };

    const rawCursorX = mapX(indexTip.x);
    const rawCursorY = mapY(indexTip.y);
    const rawZ = indexTip.z; // Depth

    // 1. Cursor Position (Index Tip)
    const cursor = this.cursorSmoother.update(rawCursorX, rawCursorY, rawZ);

    // 2. Dial Position (Fixed)
    const rawDialX = screenWidth / 2;
    const rawDialY = screenHeight / 2 + 50; // slightly lower than center for better ergonomics
    const dialPos = this.dialPosSmoother.update(rawDialX, rawDialY, 0);


    // 3. Dial Depth/Zoom (Scale)
    // z ranges typically from -0.1 to -0.5 when hand is closer.
    // Clamp to a sensible range
    const clampedZ = clamp(rawZ, -0.4, 0);
    const targetScale = mapRange(clampedZ, -0.4, 0, 1.3, 0.7);
    const scale = this.scaleSmoother.update(targetScale);

    // 4. Disable Rotation & Tilt for complete stability
    // The user requested the dial to be fixed, meaning we should rely on muscle memory.
    
    // Pinch detection for optional interactions
    const pinchDist = Math.sqrt(
      Math.pow(mapX(thumbTip.x) - mapX(indexTip.x), 2) + 
      Math.pow(mapY(thumbTip.y) - mapY(indexTip.y), 2)
    );
    const isPinching = pinchDist < 30;

    return {
      cursor: { x: cursor.x, y: cursor.y },
      dial: {
        x: dialPos.x,
        y: dialPos.y,
        scale: 1, // Fix scale too for perfect muscle memory
        rotation: 0,
        tiltX: 0,
        tiltY: 0
      },
      isPinching
    };
  }

  // Hover Selection Logic System
  checkHoverHover(elementId, isHovered, timestamp) {
    // Handle Cooldown
    if (this.isOnCooldown) {
      if (timestamp > this.cooldownEndTime) {
        this.isOnCooldown = false;
      } else {
        return { isSelected: false, progress: 0 };
      }
    }

    if (!isHovered) {
      if (this.hoverTarget === elementId) {
        this.hoverTarget = null;
        this.hoverStartTime = 0;
      }
      return { isSelected: false, progress: 0 };
    }

    // Is hovered
    if (this.hoverTarget !== elementId) {
      // New hover target
      this.hoverTarget = elementId;
      this.hoverStartTime = timestamp;
      return { isSelected: false, progress: 0 };
    }

    // Calculate progress
    const elapsed = timestamp - this.hoverStartTime;
    const progress = Math.min(elapsed / HOVER_DURATION, 1);

    if (elapsed >= HOVER_DURATION) {
      // Trigger selection
      this.isOnCooldown = true;
      this.cooldownEndTime = timestamp + COOLDOWN_DURATION;
      this.hoverTarget = null;
      return { isSelected: true, progress: 1 };
    }

    return { isSelected: false, progress };
  }
}

export const gestureEngine = new GestureEngine();
