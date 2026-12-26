import { useEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Hidden debug flag: `?motion=force` ignores `prefers-reduced-motion` so
 * animations can be verified even when the OS/browser requests reduced motion.
 */
export function isMotionForced(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('motion') === 'force';
}

/** Sync `data-motion="force"` on `<html>` so CSS rules & variants respect `?motion=force`. */
export function syncMotionForceAttribute(): boolean {
  const forced = isMotionForced();
  if (typeof document !== 'undefined') {
    if (forced) {
      document.documentElement.dataset.motion = 'force';
    } else {
      delete document.documentElement.dataset.motion;
    }
  }
  return forced;
}

/** Current reduced-motion preference, always `false` when `?motion=force` is active. */
export function prefersReducedMotion(): boolean {
  if (isMotionForced()) return false;
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Subscribe to `prefers-reduced-motion` changes while respecting `?motion=force`. */
export function subscribeReducedMotion(onChange: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  const handleChange = () => onChange(prefersReducedMotion());
  query.addEventListener('change', handleChange);
  return () => query.removeEventListener('change', handleChange);
}

export function useAppReducedMotion(): boolean {
  const [reduced, setReduced] = useState(prefersReducedMotion);

  useEffect(() => subscribeReducedMotion(setReduced), []);

  return reduced;
}
