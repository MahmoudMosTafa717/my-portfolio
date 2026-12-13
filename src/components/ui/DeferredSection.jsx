import { Suspense, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../../lib/gsap';

const REVEAL_EVENT = 'portfolio:reveal-deferred';
let globalRevealed = false;
let refreshTimer = null;
let anchorListenerBound = false;
let activeScrollJob = 0;

function scheduleScrollTriggerRefresh() {
  if (typeof window === 'undefined') return;
  if (refreshTimer) window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null;
    ScrollTrigger.refresh();
    window.__lenis?.resize?.();
  }, 80);
}

function jumpToTarget(target, immediate = false) {
  if (!target) return;
  if (window.__lenis) {
    window.__lenis.resize?.();
    window.__lenis.scrollTo(target, {
      offset: -80,
      immediate,
      duration: immediate ? 0 : 0.65,
      force: true,
    });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
  }
}

function performColdAnchorNavigation(hash) {
  const jobId = ++activeScrollJob;
  globalRevealed = true;
  window.dispatchEvent(new CustomEvent(REVEAL_EVENT));

  const start = performance.now();

  const pollUntilReady = () => {
    if (jobId !== activeScrollJob) return;

    const pendingCount = document.querySelectorAll('[data-deferred-pending="true"]').length;
    const suspenseCount = document.querySelectorAll('[data-deferred-suspense="true"]').length;
    const id = decodeURIComponent(hash.slice(1));
    const target = document.getElementById(id);

    const timedOut = performance.now() - start > 2000;
    if ((pendingCount > 0 || suspenseCount > 0 || !target) && !timedOut) {
      window.setTimeout(pollUntilReady, 35);
      return;
    }

    if (!target) return;

    // Allow useGSAP / Projects ScrollTrigger pin-spacer (+2080px) to commit on the next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (jobId !== activeScrollJob) return;
        ScrollTrigger.refresh();
        window.__lenis?.resize?.();
        jumpToTarget(target, false);

        // Post-settle correction if any downstream layout/pin refresh shifted coordinates
        window.setTimeout(() => {
          if (jobId !== activeScrollJob) return;
          ScrollTrigger.refresh();
          window.__lenis?.resize?.();
          const drift = Math.abs(target.getBoundingClientRect().top - 80);
          if (drift > 48) {
            jumpToTarget(target, true);
          }
        }, 720);
      });
    });
  };

  window.setTimeout(pollUntilReady, 25);
}

function ensureGlobalAnchorInterceptor() {
  if (typeof window === 'undefined' || anchorListenerBound) return;
  anchorListenerBound = true;

  document.addEventListener(
    'click',
    (event) => {
      const anchor = event.target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#' || hash === '#home') return;

      const hasPending =
        !globalRevealed ||
        document.querySelectorAll('[data-deferred-pending="true"]').length > 0 ||
        document.querySelectorAll('[data-deferred-suspense="true"]').length > 0 ||
        !document.getElementById(decodeURIComponent(hash.slice(1)));

      if (hasPending) {
        event.preventDefault();
        event.stopImmediatePropagation();
        performColdAnchorNavigation(hash);
      }
    },
    true
  );

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    if (hash && hash !== '#home') {
      performColdAnchorNavigation(hash);
    }
  });
}

function SuspenseMarker({ fallback }) {
  return (
    <div data-deferred-suspense="true">
      {fallback}
    </div>
  );
}

/**
 * Mounts below-the-fold lazy sections once they approach the viewport, or
 * immediately when any in-page anchor navigation occurs.
 */
export function DeferredSection({
  children,
  fallback = null,
  minHeight = '40vh',
  rootMargin = '300px 0px',
}) {
  const hostRef = useRef(null);
  const [shouldMount, setShouldMount] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (globalRevealed) return true;
    return Boolean(window.location.hash && window.location.hash !== '#home');
  });

  useEffect(() => {
    ensureGlobalAnchorInterceptor();

    if (shouldMount) {
      scheduleScrollTriggerRefresh();
      return undefined;
    }

    const handleRevealAll = () => {
      globalRevealed = true;
      setShouldMount(true);
    };

    window.addEventListener(REVEAL_EVENT, handleRevealAll);

    let observer = null;
    if ('IntersectionObserver' in window && hostRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldMount(true);
            observer?.disconnect();
          }
        },
        { rootMargin }
      );
      observer.observe(hostRef.current);
    } else {
      setShouldMount(true);
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener(REVEAL_EVENT, handleRevealAll);
    };
  }, [shouldMount, rootMargin]);

  if (!shouldMount) {
    return (
      <div
        ref={hostRef}
        data-deferred-pending="true"
        style={{ minHeight }}
        aria-hidden="true"
      />
    );
  }

  return (
    <Suspense fallback={<SuspenseMarker fallback={fallback} />}>
      {children}
    </Suspense>
  );
}
