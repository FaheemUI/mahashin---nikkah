import { useEffect, useState } from 'react';

export interface ParallaxVector {
  x: number; // -1 to 1
  y: number; // -1 to 1
}

type PermissionCapableDeviceOrientation = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

let permissionRequested = false;
let permissionGranted = false;
const permissionListeners = new Set<() => void>();

/**
 * Checks whether the current browser requires an explicit user-gesture
 * permission prompt to receive gyroscope tilt events (iOS 13+ Safari).
 */
export function needsMotionPermission(): boolean {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    return false;
  }
  const doe = DeviceOrientationEvent as PermissionCapableDeviceOrientation;
  return typeof doe.requestPermission === 'function' && !permissionGranted;
}

/**
 * Requests gyroscope permission inside a user gesture (tap / press-and-hold).
 * Safe no-op on Android, desktop, and already-granted iOS sessions.
 */
export async function requestMotionPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    return false;
  }
  if (permissionGranted) return true;

  const doe = DeviceOrientationEvent as PermissionCapableDeviceOrientation;
  if (typeof doe.requestPermission !== 'function') {
    permissionGranted = true;
    permissionListeners.forEach((fn) => fn());
    return true;
  }

  if (permissionRequested) return permissionGranted;
  permissionRequested = true;

  try {
    const result = await doe.requestPermission();
    if (result === 'granted') {
      permissionGranted = true;
      permissionListeners.forEach((fn) => fn());
      return true;
    }
  } catch {
    // User dismissed or browser blocked; allow retry on next explicit gesture
    permissionRequested = false;
  }
  return false;
}

/**
 * Smooth damped parallax driven by:
 * 1) Mobile gyroscope tilt (auto-calibrated to the user's comfortable holding angle)
 * 2) Pointer / mouse hover tracking on desktop
 * Respects prefers-reduced-motion.
 */
export function useParallax(enabled = true): ParallaxVector {
  const [vec, setVec] = useState<ParallaxVector>({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      setVec({ x: 0, y: 0 });
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setVec({ x: 0, y: 0 });
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;
    let running = true;

    // Auto-calibrated neutral posture for comfortable mobile tilt in any position
    let baseGamma: number | null = null;
    let baseBeta: number | null = null;
    let hasGyroData = false;
    let gyroAttached = false;

    const tick = () => {
      if (!running) return;
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      if (Math.abs(targetX - currentX) < 0.0005) currentX = targetX;
      if (Math.abs(targetY - currentY) < 0.0005) currentY = targetY;

      setVec((prev) => {
        if (Math.abs(prev.x - currentX) < 0.001 && Math.abs(prev.y - currentY) < 0.001) {
          return prev;
        }
        return { x: currentX, y: currentY };
      });

      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Let live gyroscope tilt own mobile once active so touch scrolling doesn't fight it
      if (hasGyroData && e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      if (!hasGyroData) {
        targetX = 0;
        targetY = 0;
      }
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      hasGyroData = true;

      if (baseGamma === null || baseBeta === null) {
        baseGamma = e.gamma;
        baseBeta = e.beta;
      } else {
        // Very slow neutral drift so changing posture naturally re-centers
        baseGamma += (e.gamma - baseGamma) * 0.006;
        baseBeta += (e.beta - baseBeta) * 0.006;
      }

      const deltaGamma = e.gamma - baseGamma;
      const deltaBeta = e.beta - baseBeta;

      const angle = window.screen.orientation?.angle ?? 0;
      let rawX = deltaGamma / 18;
      let rawY = deltaBeta / 18;

      if (angle === 90) {
        rawX = -deltaBeta / 18;
        rawY = deltaGamma / 18;
      } else if (angle === -90 || angle === 270) {
        rawX = deltaBeta / 18;
        rawY = -deltaGamma / 18;
      }

      targetX = Math.max(-1, Math.min(1, rawX));
      targetY = Math.max(-1, Math.min(1, rawY));
    };

    const attachGyro = () => {
      if (gyroAttached || !('DeviceOrientationEvent' in window)) return;
      const doe = DeviceOrientationEvent as PermissionCapableDeviceOrientation;
      if (typeof doe.requestPermission === 'function' && !permissionGranted) {
        return;
      }
      gyroAttached = true;
      window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    attachGyro();
    permissionListeners.add(attachGyro);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      running = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      if (gyroAttached) {
        window.removeEventListener('deviceorientation', handleOrientation);
      }
      permissionListeners.delete(attachGyro);
    };
  }, [enabled]);

  return vec;
}
