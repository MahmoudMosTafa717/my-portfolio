import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/gsap';

export function WaveDivider({ className = '' }) {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      if (
        prefersReducedMotion() ||
        !containerRef.current ||
        (typeof window !== 'undefined' &&
          (window.innerWidth < 1024 || window.matchMedia?.('(pointer: coarse)')?.matches))
      ) {
        return;
      }

      const root = containerRef.current;

      // Opposing horizontal scroll-scrubbed drift on outer wave wrappers
      gsap.fromTo(
        '.wave-layer-back',
        { xPercent: -2.5 },
        {
          xPercent: 2.5,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        '.wave-layer-mid',
        { xPercent: 2 },
        {
          xPercent: -2,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        '.wave-layer-front',
        { xPercent: -1.5 },
        {
          xPercent: 1.5,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative w-full h-12 sm:h-16 md:h-20 overflow-hidden pointer-events-none select-none -mt-6 sm:-mt-8 z-10 ${className}`}
    >
      {/* Back monochrome wave */}
      <div className="wave-layer-back absolute inset-0 w-[112%] -ml-[6%]">
        <svg
          className="wave-svg-back h-full w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            className="fill-zinc-200/60 dark:fill-zinc-800/50"
            d="M0,48 C240,12 480,84 720,48 C960,12 1200,84 1440,48 L1440,120 L0,120 Z"
          />
        </svg>
      </div>

      {/* Mid monochrome wave */}
      <div className="wave-layer-mid absolute inset-0 w-[112%] -ml-[6%]">
        <svg
          className="wave-svg-mid h-full w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            className="fill-zinc-100/80 dark:fill-zinc-900/65"
            d="M0,64 C288,96 576,24 864,58 C1104,86 1296,38 1440,54 L1440,120 L0,120 Z"
          />
        </svg>
      </div>

      {/* Front seamless wave matching About+Skills band background */}
      <div className="wave-layer-front absolute inset-0 w-[112%] -ml-[6%]">
        <svg
          className="wave-svg-front h-full w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
        >
          <path
            className="fill-zinc-50 dark:fill-zinc-950"
            d="M0,78 C320,38 640,104 960,68 C1160,46 1320,82 1440,70 L1440,120 L0,120 Z"
          />
        </svg>
      </div>
    </div>
  );
}

export default WaveDivider;
