import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const INTRO_SEEN_KEY = 'portfolio_intro_seen';
const RING_RADIUS = 52;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function shouldSkipIntro() {
  if (typeof window === 'undefined') return true;
  if (prefersReducedMotion()) return true;
  if (window.innerWidth < 1024 || window.matchMedia?.('(pointer: coarse)')?.matches) {
    return true;
  }
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * IntroCurtain
 * - Ultra-fast (~0.62s) obsidian intro loader with M. monogram, SVG ring, and counter
 * - Lifts cleanly with a curved SVG wave silhouette and triggers `onComplete` early (~0.26s) for optimal LCP
 * - Skipped automatically for reduced motion or repeat visits in the same session
 */
export function IntroCurtain({ onComplete }) {
  const [done, setDone] = useState(shouldSkipIntro);

  const curtainRef = useRef(null);
  const monogramRef = useRef(null);
  const ringRef = useRef(null);
  const counterRef = useRef(null);
  const wavePathRef = useRef(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const fireOnComplete = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete?.();
    };

    if (done) {
      fireOnComplete();
      return undefined;
    }

    const ctx = gsap.context(() => {
      const progressState = { value: 0 };

      if (ringRef.current) {
        gsap.set(ringRef.current, {
          strokeDasharray: RING_CIRCUMFERENCE,
          strokeDashoffset: RING_CIRCUMFERENCE,
        });
      }

      const tl = gsap.timeline({
        onComplete: () => {
          try {
            window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
          } catch {
            // Ignore storage errors in restricted browsing modes
          }
          fireOnComplete();
          setDone(true);
        },
      });

      // 1. Fast numeric counter (000 -> 100) + circular progress ring (0.18s)
      tl.to(
        progressState,
        {
          value: 100,
          duration: 0.18,
          ease: 'power2.out',
          onUpdate: () => {
            if (counterRef.current) {
              counterRef.current.textContent = String(
                Math.round(progressState.value)
              ).padStart(3, '0');
            }
          },
        },
        0
      );

      if (ringRef.current) {
        tl.to(
          ringRef.current,
          {
            strokeDashoffset: 0,
            duration: 0.18,
            ease: 'power2.out',
          },
          0
        );
      }

      // 2. Subtle scale pulse on the M. monogram
      if (monogramRef.current) {
        tl.to(
          monogramRef.current,
          {
            scale: 1.07,
            duration: 0.05,
            ease: 'power2.out',
            yoyo: true,
            repeat: 1,
          },
          0.1
        );
      }

      // 3. Smooth upward curtain lift with trailing SVG wave silhouette (0.42s starting at 0.20s -> 0.62s total)
      if (curtainRef.current) {
        tl.to(
          curtainRef.current,
          {
            yPercent: -100,
            duration: 0.42,
            ease: 'power4.inOut',
          },
          0.2
        );
      }

      if (wavePathRef.current) {
        tl.to(
          wavePathRef.current,
          {
            attr: { d: 'M0,0 L1440,0 L1440,0 Q720,0 0,0 Z' },
            duration: 0.42,
            ease: 'power4.inOut',
          },
          0.2
        );
      }

      // 4. Trigger Hero entrance early during lift to preserve <= 2500ms LCP
      tl.call(fireOnComplete, null, 0.26);
    }, curtainRef);

    // Hard safety fallback so throttled/background tabs can never stall the intro curtain
    const fallbackTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch {
        // Ignore storage errors
      }
      fireOnComplete();
      setDone(true);
    }, 950);

    return () => {
      window.clearTimeout(fallbackTimer);
      ctx.revert();
    };
  }, [done, onComplete]);

  if (done) return null;

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-auto will-change-transform"
    >
      <div className="w-full h-full bg-[#09090b] text-white flex flex-col items-center justify-center overflow-hidden">
        <div className="relative flex items-center justify-center w-32 h-32">
          <svg
            className="absolute inset-0 w-full h-full -rotate-90"
            viewBox="0 0 120 120"
            fill="none"
          >
            <circle
              cx="60"
              cy="60"
              r={RING_RADIUS}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />
            <circle
              ref={ringRef}
              cx="60"
              cy="60"
              r={RING_RADIUS}
              stroke="url(#curtainRingGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient
                id="curtainRingGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#71717a" />
              </linearGradient>
            </defs>
          </svg>

          <span
            ref={monogramRef}
            className="text-5xl sm:text-6xl font-black tracking-tighter select-none"
          >
            M.
          </span>
        </div>

        <span
          ref={counterRef}
          className="mt-5 font-mono text-xs tracking-[0.3em] text-zinc-400 tabular-nums select-none"
        >
          000
        </span>
      </div>

      {/* Curved SVG bottom wave silhouette below the overlay */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="absolute left-0 top-full w-full h-[72px] sm:h-[120px] pointer-events-none block"
      >
        <path
          ref={wavePathRef}
          fill="#09090b"
          d="M0,0 L1440,0 L1440,0 Q720,120 0,0 Z"
        />
      </svg>
    </div>
  );
}
