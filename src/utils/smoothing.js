/**
 * Smoothing utilities for hand tracking to prevent jitter
 */

export class ExponentialSmoothing {
  constructor(alpha = 0.3) {
    this.alpha = alpha; // 1 means no smoothing, 0 means ignore current
    this.value = null;
  }

  update(currentValue) {
    if (this.value === null) {
      this.value = currentValue;
      return this.value;
    }
    
    // Apply exponential smoothing: smoothed = prev * (1 - alpha) + current * alpha
    this.value = this.value * (1 - this.alpha) + currentValue * this.alpha;
    return this.value;
  }

  reset() {
    this.value = null;
  }
}

export class PointSmoothing {
  constructor(alpha = 0.3, distanceThreshold = 5) {
    this.alpha = alpha;
    this.x = null;
    this.y = null;
    this.z = null;
    this.distanceThreshold = distanceThreshold; // Ignore movements smaller than this (in px)
  }

  update(x, y, z = 0) {
    if (this.x === null || this.y === null) {
      this.x = x;
      this.y = y;
      this.z = z;
      return { x: this.x, y: this.y, z: this.z };
    }

    const dx = x - this.x;
    const dy = y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Ignore micro movements for stability
    if (dist < this.distanceThreshold) {
      return { x: this.x, y: this.y, z: this.z };
    }

    this.x = this.x * (1 - this.alpha) + x * this.alpha;
    this.y = this.y * (1 - this.alpha) + y * this.alpha;
    this.z = this.z * (1 - this.alpha) + z * this.alpha;

    return { x: this.x, y: this.y, z: this.z };
  }

  reset() {
    this.x = null;
    this.y = null;
    this.z = null;
  }
}

// Special angle smoothing that handles the 360->0 boundary
export class AngleSmoothing {
  constructor(alpha = 0.2) {
    this.alpha = alpha;
    this.angle = null;
  }

  update(currentAngle) {
    if (this.angle === null) {
      this.angle = currentAngle;
      return this.angle;
    }

    // Handle wrapping around 360 degrees
    let delta = currentAngle - this.angle;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;

    this.angle = this.angle + delta * this.alpha;
    
    // Normalize back to 0-360
    while (this.angle < 0) this.angle += 360;
    while (this.angle >= 360) this.angle -= 360;

    return this.angle;
  }
}
