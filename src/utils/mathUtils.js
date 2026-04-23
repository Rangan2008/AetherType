/**
 * Math utility functions for the VR interface
 */

// Calculate angle between two points on the screen (0 to 360)
export const calculateAngle = (cx, cy, ex, ey) => {
  const dy = ey - cy;
  const dx = ex - cx;
  let theta = Math.atan2(dy, dx); // range (-PI, PI]
  theta *= 180 / Math.PI; // rads to degs, range (-180, 180]
  if (theta < 0) theta = 360 + theta; // range [0, 360)
  return theta;
};

// Normalize angle to be between 0 and 360
export const normalizeAngle = (angle) => {
  return ((angle % 360) + 360) % 360;
};

// Calculate normalized delta angle (-180 to 180) for rotation
export const getAngleDelta = (current, previous) => {
  let delta = current - previous;
  // Normalize delta to be between -180 and 180
  while (delta > 180) delta -= 360;
  while (delta < -180) delta += 360;
  return delta;
};

// Clamp a value within a range
export const clamp = (value, min, max) => {
  return Math.min(Math.max(value, min), max);
};

// Map a value from one range to another
export const mapRange = (value, inMin, inMax, outMin, outMax) => {
  return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
};
