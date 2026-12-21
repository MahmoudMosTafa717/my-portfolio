import { Suspense, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { prefersReducedMotion } from '../lib/gsap';
import { ACTIVE_SEASON, resolveSeason } from './seasonConfig';
import { SEASON_REGISTRY } from './seasonRegistry';

const SeasonContext = createContext({
  season: 'none',
  effects: SEASON_REGISTRY.none,
  reducedMotion: false,
});

export function useSeason() {
  return useContext(SeasonContext);
}

/**
 * SeasonProvider
 * - Wraps the app and injects the active season's atmospheric overlay + footer slot.
 * - Defers overlay hydration until after first paint so initial LCP/TBT stay untouched.
 * - Automatically disables motion overlays when `prefers-reduced-motion: reduce` is enabled.
 */
export function SeasonProvider({ season = ACTIVE_SEASON, children }) {
  const activeSeason = resolveSeason(season);
  const effects = SEASON_REGISTRY[activeSeason] || SEASON_REGISTRY.none;

  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());
  const [overlayReady, setOverlayReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!effects.Overlay || reducedMotion) {
      setOverlayReady(false);
      return undefined;
    }

    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 1024;
    let cancelled = false;
    let idleId = null;
    let timerId = null;

    const mountOverlay = () => {
      if (!cancelled) setOverlayReady(true);
    };

    if (isMobileViewport) {
      timerId = window.setTimeout(mountOverlay, 2100);
    } else if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(mountOverlay, { timeout: 900 });
    } else {
      timerId = window.setTimeout(mountOverlay, 450);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [effects.Overlay, reducedMotion]);

  const contextValue = useMemo(
    () => ({
      season: activeSeason,
      effects,
      reducedMotion,
    }),
    [activeSeason, effects, reducedMotion]
  );

  const ActiveOverlay = effects.Overlay;

  return (
    <SeasonContext.Provider value={contextValue}>
      {children}
      {overlayReady && ActiveOverlay && !reducedMotion && (
        <Suspense fallback={null}>
          <ActiveOverlay />
        </Suspense>
      )}
    </SeasonContext.Provider>
  );
}

export default SeasonProvider;
