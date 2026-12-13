import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';

/**
 * SmoothScrollProvider
 * - Initializes Lenis smooth scrolling on desktop/reduced-motion-off environments
 * - Syncs Lenis RAF loop with GSAP ticker and ScrollTrigger
 * - Handles smooth anchor navigation (`a[href^="#"]`) with navbar offset
 * - Refreshes ScrollTrigger when lazy-loaded sections resize `#main-content`
 * - Renders a fixed 2px top brand scroll progress indicator
 */
export function SmoothScrollProvider({ children }) {
  const progressRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const reducedMotion = prefersReducedMotion();
    const isCoarseOrNarrow =
      window.innerWidth < 1024 || window.matchMedia?.('(pointer: coarse)')?.matches;
    let disposed = false;
    let lenis = null;
    let tick = null;
    let resizeObserver = null;
    let resizeTimer = null;

    const scheduleRefresh = () => {
      if (resizeTimer) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);
    };

    const onAnchorClick = (e) => {
      if (!(e.target instanceof Element)) return;
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const id = decodeURIComponent(href.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -80 });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'auto' });
      }
    };

    if (!reducedMotion && !isCoarseOrNarrow) {
      import('lenis')
        .then(({ default: Lenis }) => {
          if (disposed) return;
          lenis = new Lenis({
            lerp: 0.09,
            smoothWheel: true,
            syncTouch: false,
          });

          window.__lenis = lenis;
          lenis.on('scroll', ScrollTrigger.update);

          tick = (time) => {
            lenis.raf(time * 1000);
          };

          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);
        })
        .catch(() => {});
    }

    document.addEventListener('click', onAnchorClick);

    const mainContent = document.getElementById('main-content');
    if (mainContent && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleRefresh);
      resizeObserver.observe(mainContent);
    }

    window.addEventListener('load', scheduleRefresh);

    const ctx = gsap.context(() => {
      if (!progressRef.current) return;

      gsap.set(progressRef.current, { scaleX: 0 });
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (progressRef.current) {
            progressRef.current.style.transform = `scaleX(${self.progress})`;
          }
        },
      });
    });

    return () => {
      disposed = true;
      ctx.revert();
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('load', scheduleRefresh);

      if (resizeTimer) {
        window.clearTimeout(resizeTimer);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }

      if (lenis) {
        if (tick) {
          gsap.ticker.remove(tick);
        }
        lenis.off('scroll', ScrollTrigger.update);
        lenis.destroy();
        if (window.__lenis === lenis) {
          delete window.__lenis;
        }
      }
    };
  }, []);

  return (
    <>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none origin-left bg-gradient-to-r from-zinc-400 via-zinc-700 to-zinc-950 dark:from-zinc-600 dark:via-zinc-300 dark:to-white will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
      {children}
    </>
  );
}
