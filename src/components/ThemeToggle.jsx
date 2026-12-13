import { useState, useEffect, useRef, useId } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

const REST_BEAD_Y = 52;
const CORD_ORIGIN_Y = 25;
const PULL_THRESHOLD_DY = 16;
const PULL_THRESHOLD_DIST = 24;
const MIN_DY = -24;
const MAX_DY = 110;
const MAX_DX = 90;
const SOFT_LIMIT = 72;

/**
 * Smooth rubber-band damping beyond `softZone` so pulling approaches `limit`
 * asymptotically without ever hitting a harsh invisible wall.
 */
function rubberBand(val, limit, softZone = SOFT_LIMIT) {
  const abs = Math.abs(val);
  if (abs <= softZone) return val;
  const sign = val < 0 ? -1 : 1;
  const excess = abs - softZone;
  const span = Math.max(1, limit - softZone);
  const damped = softZone + (span * excess) / (excess + span * 1.15);
  return sign * damped;
}

function rubberBandY(val) {
  if (val >= 0) {
    return rubberBand(val, MAX_DY, SOFT_LIMIT);
  }
  const negSoft = MIN_DY * 0.5;
  if (val >= negSoft) return val;
  const excess = Math.abs(val - negSoft);
  const span = Math.max(1, Math.abs(MIN_DY - negSoft));
  return negSoft - (span * excess) / (excess + span * 1.15);
}

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = window.localStorage.getItem('theme');
      if (savedTheme) return savedTheme;
    }
    return 'light'; // Light mode by default
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  return [theme, setTheme];
}

export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const coneGradId = useId();
  const isLight = theme === 'light';

  const [isDragging, setIsDragging] = useState(false);
  const [isPastThreshold, setIsPastThreshold] = useState(false);

  const cordRef = useRef(null);
  const beadGroupRef = useRef(null);
  const animRef = useRef(null);
  const pullStateRef = useRef({ x: 0, y: 0 });
  const lastPointerUpRef = useRef(0);
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    downX: 0,
    downY: 0,
    maxPull: 0,
    currentDx: 0,
    currentDy: 0,
  });

  const updateCord = (dx, dy) => {
    const beadY = REST_BEAD_Y + dy;
    const beadX = 18 + dx;
    const cx = 18 + dx * 0.45;
    const cy = CORD_ORIGIN_Y + (beadY - CORD_ORIGIN_Y) * 0.55;
    // Negate SVG clockwise rotation so the hanging bead aligns with the cord tangent
    const tangentAngle = (-Math.atan2(beadX - cx, beadY - cy) * 180) / Math.PI;

    if (cordRef.current) {
      cordRef.current.setAttribute(
        'd',
        `M 18 ${CORD_ORIGIN_Y} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${beadX.toFixed(2)} ${beadY.toFixed(2)}`
      );
    }

    if (beadGroupRef.current) {
      beadGroupRef.current.setAttribute(
        'transform',
        `translate(${(beadX - 18).toFixed(2)}, ${(beadY - REST_BEAD_Y).toFixed(2)}) rotate(${tangentAngle.toFixed(2)}, 18, ${REST_BEAD_Y})`
      );
    }
  };

  useEffect(() => {
    updateCord(0, 0);
    return () => {
      if (animRef.current) {
        animRef.current.kill();
        animRef.current = null;
      }
    };
  }, []);

  const springBackToRest = () => {
    if (animRef.current) {
      animRef.current.kill();
      animRef.current = null;
    }

    if (prefersReducedMotion()) {
      pullStateRef.current = { x: 0, y: 0 };
      updateCord(0, 0);
      return;
    }

    animRef.current = gsap.to(pullStateRef.current, {
      x: 0,
      y: 0,
      duration: 0.95,
      ease: 'elastic.out(1.45, 0.25)',
      onUpdate: () => {
        updateCord(pullStateRef.current.x, pullStateRef.current.y);
      },
      onComplete: () => {
        animRef.current = null;
      },
    });
  };

  const triggerClickPull = () => {
    if (animRef.current) {
      animRef.current.kill();
      animRef.current = null;
    }

    if (prefersReducedMotion()) {
      pullStateRef.current = { x: 0, y: 0 };
      updateCord(0, 0);
      setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        animRef.current = null;
        setIsPastThreshold(false);
      },
    });

    tl.to(pullStateRef.current, {
      x: 0,
      y: 22,
      duration: 0.11,
      ease: 'power2.in',
      onUpdate: () => {
        updateCord(pullStateRef.current.x, pullStateRef.current.y);
      },
    })
      .call(() => {
        setIsPastThreshold(true);
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      })
      .to(pullStateRef.current, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1.35, 0.28)',
        onUpdate: () => {
          updateCord(pullStateRef.current.x, pullStateRef.current.y);
        },
      });

    animRef.current = tl;
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();

    if (animRef.current) {
      animRef.current.kill();
      animRef.current = null;
    }

    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore pointer capture failures on synthetic/unsupported targets
    }

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX - pullStateRef.current.x,
      startY: e.clientY - pullStateRef.current.y,
      downX: e.clientX,
      downY: e.clientY,
      maxPull: 0,
      currentDx: pullStateRef.current.x,
      currentDy: pullStateRef.current.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active || (drag.pointerId !== null && e.pointerId !== drag.pointerId)) {
      return;
    }
    e.stopPropagation();

    const rawDx = e.clientX - drag.startX;
    const rawDy = e.clientY - drag.startY;
    const dx = rubberBand(rawDx, MAX_DX);
    const dy = rubberBandY(rawDy);
    const pointerMoveDist = Math.hypot(e.clientX - drag.downX, e.clientY - drag.downY);

    if (pointerMoveDist > drag.maxPull) {
      drag.maxPull = pointerMoveDist;
    }

    drag.currentDx = dx;
    drag.currentDy = dy;
    pullStateRef.current = { x: dx, y: dy };
    updateCord(dx, dy);

    const thresholdMet =
      dy >= PULL_THRESHOLD_DY || Math.hypot(dx, dy) >= PULL_THRESHOLD_DIST;
    setIsPastThreshold((prev) => (prev !== thresholdMet ? thresholdMet : prev));
  };

  const finishDrag = (e, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag.active || (drag.pointerId !== null && e.pointerId !== drag.pointerId)) {
      return;
    }
    e.stopPropagation();

    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const { maxPull, currentDx, currentDy } = drag;
    drag.active = false;
    drag.pointerId = null;
    setIsDragging(false);
    setIsPastThreshold(false);

    if (cancelled) {
      springBackToRest();
      return;
    }

    lastPointerUpRef.current = performance.now();

    if (maxPull >= 6) {
      if (
        currentDy >= PULL_THRESHOLD_DY ||
        Math.hypot(currentDx, currentDy) >= PULL_THRESHOLD_DIST
      ) {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      }
      springBackToRest();
    } else {
      triggerClickPull();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      triggerClickPull();
    }
  };

  const handleClick = (e) => {
    e.stopPropagation();
    if (dragRef.current.active || performance.now() - lastPointerUpRef.current < 80) {
      return;
    }
    triggerClickPull();
  };

  const statusLabel = isPastThreshold ? 'Release' : isLight ? 'On' : 'Off';

  return (
    <div
      role="switch"
      tabIndex={0}
      aria-checked={isLight}
      aria-label="Pull lamp cord to toggle light and dark mode"
      title={isLight ? 'Pull cord — Lamp On' : 'Pull cord — Lamp Off'}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      className="group relative h-8 w-9 flex items-center justify-center overflow-visible select-none cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-white"
    >
      {/* Hanging Pendant Lamp + Pull-Cord SVG */}
      <svg
        viewBox="0 0 36 86"
        width="36"
        height="86"
        className="absolute top-0 left-0 overflow-visible pointer-events-none"
      >
        <defs>
          <linearGradient id={coneGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle downward light-cone aura when Lamp is ON */}
        <polygon
          points="9,18.5 27,18.5 34,46 2,46"
          fill={`url(#${coneGradId})`}
          style={{
            opacity: isLight ? (isPastThreshold ? 0.38 : 0.28) : 0,
            transition: 'opacity 220ms ease',
          }}
        />

        {/* Top mounting wire stem & collar */}
        <line
          x1="18"
          y1="0"
          x2="18"
          y2="7"
          stroke={isLight ? '#27272a' : '#d4d4d8'}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <rect
          x="15.5"
          y="6"
          width="5"
          height="2.5"
          rx="1"
          fill={isLight ? '#27272a' : '#d4d4d8'}
        />

        {/* Glass Bulb beneath the shade */}
        <g
          style={{
            transform: isPastThreshold ? 'scale(1.12)' : 'scale(1)',
            transformOrigin: '18px 21px',
            transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          <circle
            cx="18"
            cy="21"
            r="4.5"
            fill={
              isLight
                ? '#ffffff'
                : isPastThreshold
                  ? '#3f3f46'
                  : '#27272a'
            }
            stroke={isLight ? '#d4d4d8' : '#3f3f46'}
            strokeWidth="0.65"
            style={{
              filter: isLight
                ? isPastThreshold
                  ? 'drop-shadow(0 0 11px rgba(255,255,255,1)) drop-shadow(0 0 3px rgba(24,24,27,0.24))'
                  : 'drop-shadow(0 0 8px rgba(255,255,255,0.95)) drop-shadow(0 0 2px rgba(24,24,27,0.18))'
                : 'none',
              transition: 'fill 200ms ease, filter 200ms ease',
            }}
          />
          {!isLight && (
            <path
              d="M 16.3 20.6 Q 18 18.2 19.7 20.6"
              fill="none"
              stroke={isPastThreshold ? '#a1a1aa' : '#71717a'}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* Minimalist Flared Pendant Shade */}
        <path
          d="M 14.5 8.5 L 21.5 8.5 L 28.5 18.5 Q 18 19.8 7.5 18.5 Z"
          fill={isLight ? '#18181b' : '#e4e4e7'}
          style={{ transition: 'fill 250ms ease' }}
        />
        <ellipse
          cx="18"
          cy="18.6"
          rx="10"
          ry="1.2"
          fill={isLight ? '#27272a' : '#a1a1aa'}
          opacity="0.45"
        />

        {/* Interactive Hit Layer for Lamp, Cord & Bead */}
        <g
          className={`pointer-events-auto ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{ touchAction: 'none' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Generous invisible hit zone over lamp & cord */}
          <rect x="0" y="-4" width="36" height="76" rx="16" fill="transparent" />

          {/* Hanging Pull-Cord */}
          <path
            ref={cordRef}
            d="M 18 25 Q 18 39.85 18 52"
            fill="none"
            stroke={isLight ? '#52525b' : '#a1a1aa'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Pull Bead / Cylindrical Handle */}
          <g ref={beadGroupRef}>
            {/* Generous invisible hit circle around the bead */}
            <circle cx="18" cy="55" r="22" fill="transparent" />
            {/* Metallic collar */}
            <rect
              x="16.4"
              y="50.4"
              width="3.2"
              height="2.2"
              rx="0.8"
              fill={isLight ? '#71717a' : '#d4d4d8'}
            />
            {/* Sleek cylindrical capsule bead */}
            <rect
              x="15"
              y="52.4"
              width="6"
              height="8.2"
              rx="3"
              fill={isLight ? '#18181b' : '#f4f4f5'}
              stroke={isLight ? '#3f3f46' : '#a1a1aa'}
              strokeWidth="0.7"
            />
            <line
              x1="16.8"
              y1="54.2"
              x2="16.8"
              y2="58.6"
              stroke={isLight ? '#52525b' : '#ffffff'}
              strokeWidth="0.75"
              strokeLinecap="round"
              opacity="0.75"
            />
          </g>
        </g>
      </svg>

      {/* Subtle Floating Micro-Hint on Hover / Drag (Desktop) */}
      <span
        aria-hidden="true"
        className={`hidden sm:block pointer-events-none absolute top-[64px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-zinc-200/80 bg-white/90 px-2 py-0.5 text-[10px] font-medium tracking-wide text-zinc-700 shadow-sm backdrop-blur-sm transition-opacity duration-200 dark:border-white/10 dark:bg-zinc-900/90 dark:text-zinc-200 ${
          isDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        {isDragging ? statusLabel : `Pull · ${statusLabel}`}
      </span>
    </div>
  );
}
