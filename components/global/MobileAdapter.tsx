'use client';

import { useEffect, useRef } from 'react';

/**
 * MobileGyro — attaches to a React Three Fiber / CSS perspective scene.
 * Reads DeviceOrientationEvent and emits normalized { x, y } values
 * that can be consumed via a ref anywhere in the component tree.
 *
 * Usage:
 *   const tilt = useMobileGyro();
 *   // tilt.current = { x: -0.5..0.5, y: -0.5..0.5 }
 */
export function useMobileGyro() {
  const tilt = useRef({ x: 0, y: 0 });

  useEffect(() => {
    // Only attach on touch devices
    if (typeof window === 'undefined' || !window.DeviceOrientationEvent) return;
    if (!navigator.maxTouchPoints) return;

    const handler = (e: DeviceOrientationEvent) => {
      // gamma = left-right tilt (-90..90), beta = front-back tilt (-180..180)
      const gamma = e.gamma ?? 0; // left/right
      const beta  = e.beta  ?? 0; // front/back

      tilt.current = {
        x: Math.max(-0.5, Math.min(0.5, gamma / 90)),
        y: Math.max(-0.5, Math.min(0.5, (beta - 30) / 60)), // -30 offset for natural hold angle
      };
    };

    window.addEventListener('deviceorientation', handler, { passive: true });
    return () => window.removeEventListener('deviceorientation', handler);
  }, []);

  return tilt;
}

/**
 * MobileHaptics — vibrate on interaction (degrades gracefully)
 */
export function haptic(pattern: number | number[] = 10) {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(pattern);
  }
}

/**
 * MobileTouchSwipe — detects swipe direction
 */
export function useTouchSwipe(onSwipe: (dir: 'left' | 'right' | 'up' | 'down') => void) {
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      start.current = { x: t.clientX, y: t.clientY };
    };

    const onEnd = (e: TouchEvent) => {
      if (!start.current) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.current.x;
      const dy = t.clientY - start.current.y;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);

      if (Math.max(adx, ady) < 40) return; // too short

      if (adx > ady) {
        onSwipe(dx > 0 ? 'right' : 'left');
      } else {
        onSwipe(dy > 0 ? 'down' : 'up');
      }
      start.current = null;
    };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend',   onEnd,   { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend',   onEnd);
    };
  }, [onSwipe]);
}

export default function MobileAdapter() {
  return null; // Utility component — all logic is in hooks above
}
