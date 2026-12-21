import { useEffect, useId, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/gsap';

/**
 * Accumulated snow on the Footer:
 * 1. Soft sculpted snowcrest settled along the top edge/border of the footer.
 * 2. Deep banked snowdrifts resting across the very bottom edge of the page,
 *    tapered gently under the center footer text so links stay crisp & legible.
 * 3. Lightweight settling-flake canvas (pauses via IntersectionObserver when off-screen)
 *    that gradually lands and glistens along the footer snowbank ridge.
 */
export function WinterFooterSnow() {
  const uid = useId().replace(/:/g, '');
  const canvasRef = useRef(null);
  const hostRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Lightweight bottom landing/settling flakes along the footer snow crest
  useEffect(() => {
    if (reducedMotion) return undefined;
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let disposed = false;
    let isVisible = false;
    let isDark = document.documentElement.classList.contains('dark');
    let width = 0;
    let height = 0;
    let rafId = 0;

    // Normalized bottom snowbank profile so flakes land along the curved crest
    const getCrestY = (nx) => {
      const sideMound = Math.pow(Math.abs(nx - 0.5) * 2, 1.65) * 18;
      const wave = Math.sin(nx * Math.PI * 5 + 0.4) * 3.5 + Math.cos(nx * Math.PI * 9) * 1.8;
      return Math.max(8, 12 + sideMound + wave);
    };

    const count = 24;
    const flakes = Array.from({ length: count }, (_, i) => ({
      nx: (i + Math.random()) / count,
      y: Math.random() * 44,
      vy: 14 + Math.random() * 18,
      vx: -4 + Math.random() * 8,
      r: 1.1 + Math.random() * 1.7,
      landed: false,
      melt: 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    updateSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    resizeObserver?.observe(canvas);

    const themeObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            isDark = document.documentElement.classList.contains('dark');
          })
        : null;
    themeObserver?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let lastTime = performance.now();

    const render = (now) => {
      if (disposed || !isVisible || document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        const crestH = getCrestY(f.nx);
        const landingY = height - crestH;

        if (!f.landed) {
          f.y += f.vy * dt;
          f.nx += (f.vx * dt + Math.sin(now * 0.002 + f.phase) * 3 * dt) / Math.max(width, 1);
          if (f.nx < 0) f.nx = 1;
          if (f.nx > 1) f.nx = 0;

          if (f.y >= landingY) {
            f.y = landingY;
            f.landed = true;
            f.melt = 1.0;
          }
        } else {
          f.melt -= dt * 0.45;
          if (f.melt <= 0) {
            f.landed = false;
            f.y = -4;
            f.nx = Math.random();
          }
        }

        const alpha = f.landed
          ? Math.max(0, f.melt) * (isDark ? 0.9 : 0.95)
          : isDark
            ? 0.72
            : 0.75;

        ctx.fillStyle = isDark
          ? `rgba(241, 245, 249, ${alpha.toFixed(3)})`
          : `rgba(148, 163, 184, ${alpha.toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(f.nx * width, f.y, f.r * (f.landed ? 1.15 : 1), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!disposed && !rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) startLoop();
              else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(host);

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isVisible) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-season-footer="winter"
      className="pointer-events-none absolute inset-0 z-0 overflow-x-clip select-none"
    >
      {/* 1. Accumulated Snowcrest clinging along the Top Ledge / Border of the Footer */}
      <svg
        viewBox="0 0 1440 34"
        preserveAspectRatio="none"
        className="absolute -top-[10px] inset-x-0 h-[22px] sm:h-[26px] w-full drop-shadow-[0_2px_4px_rgba(100,116,139,0.22)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
      >
        <defs>
          <linearGradient id={`${uid}-top-snow-light`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`${uid}-top-snow-dark`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Back icy drift silhouette */}
        <path
          d="M0,12 C110,2 215,18 330,10 C455,2 560,16 690,8 C810,1 925,17 1050,9 C1175,2 1310,16 1440,8 L1440,22 C1310,28 1190,18 1060,24 C920,30 800,16 670,22 C540,28 420,18 290,24 C170,30 80,18 0,22 Z"
          className="fill-slate-300/75 dark:fill-slate-400/35"
        />

        {/* Crisp white scalloped foreground snow ledge (light & dark variants) */}
        <path
          d="M0,10 C75,1 155,15 245,9 C340,2 425,14 520,10 C610,6 705,15 805,8 C910,1 1010,14 1115,9 C1225,4 1340,15 1440,7 L1440,18 C1345,27 1255,15 1140,22 C1025,29 935,16 820,21 C710,26 625,15 515,21 C405,27 325,15 215,22 C120,28 55,17 0,20 Z"
          fill={`url(#${uid}-top-snow-light)`}
          className="dark:hidden"
        />
        <path
          d="M0,10 C75,1 155,15 245,9 C340,2 425,14 520,10 C610,6 705,15 805,8 C910,1 1010,14 1115,9 C1225,4 1340,15 1440,7 L1440,18 C1345,27 1255,15 1140,22 C1025,29 935,16 820,21 C710,26 625,15 515,21 C405,27 325,15 215,22 C120,28 55,17 0,20 Z"
          fill={`url(#${uid}-top-snow-dark)`}
          className="hidden dark:block"
        />
      </svg>

      {/* 2. Settling Snowflakes Canvas landing softly onto the bottom Footer snowbank */}
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          className="absolute bottom-0 inset-x-0 h-[56px] w-full"
        />
      )}

      {/* 3. Deep Accumulated Snowdrifts banked at the very Bottom Edge */}
      <svg
        viewBox="0 0 1440 46"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 h-[34px] sm:h-[40px] w-full"
      >
        <defs>
          <linearGradient id={`${uid}-bot-back-light`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`${uid}-bot-front-light`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
          <linearGradient id={`${uid}-bot-back-dark`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`${uid}-bot-front-dark`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="65%" stopColor="#e2e8f0" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.98" />
          </linearGradient>
        </defs>

        {/* Back layer: deeper frosted snowbank mounds */}
        <path
          d="M0,10 C125,0 245,22 390,24 C535,26 620,30 735,28 C860,26 975,20 1110,16 C1245,12 1350,2 1440,12 L1440,46 L0,46 Z"
          fill={`url(#${uid}-bot-back-light)`}
          className="dark:hidden"
        />
        <path
          d="M0,10 C125,0 245,22 390,24 C535,26 620,30 735,28 C860,26 975,20 1110,16 C1245,12 1350,2 1440,12 L1440,46 L0,46 Z"
          fill={`url(#${uid}-bot-back-dark)`}
          className="hidden dark:block"
        />

        {/* Crisp icy ridge shadow under foreground crest (adds 3D depth in light mode) */}
        <path
          d="M0,18 C140,8 265,28 425,31 C565,33 655,34 760,32 C885,30 1005,22 1145,24 C1275,26 1365,10 1440,18 L1440,21 C1365,13 1275,29 1145,27 C1005,25 885,33 760,35 C655,37 565,36 425,34 C265,31 140,11 0,21 Z"
          className="fill-slate-400/55 dark:fill-white/45"
        />

        {/* Foreground pure snowbank */}
        <path
          d="M0,19 C140,9 265,29 425,32 C565,34 655,35 760,33 C885,31 1005,23 1145,25 C1275,27 1365,11 1440,19 L1440,46 L0,46 Z"
          fill={`url(#${uid}-bot-front-light)`}
          className="dark:hidden"
        />
        <path
          d="M0,19 C140,9 265,29 425,32 C565,34 655,35 760,33 C885,31 1005,23 1145,25 C1275,27 1365,11 1440,19 L1440,46 L0,46 Z"
          fill={`url(#${uid}-bot-front-dark)`}
          className="hidden dark:block"
        />
      </svg>
    </div>
  );
}

export default WinterFooterSnow;
