import { useEffect, useRef, useState } from 'react';

/**
 * CustomCursor
 * - Zero-latency inner dot: always visible & updated synchronously on pointermove
 * - GPU-only outer ring: fixed 36x36 composited layer (scale + opacity only, zero layout transitions)
 * - Contextual [data-cursor] badge: floats offset beside the dot so the primary pointer never lags
 * - Auto-sleeps its requestAnimationFrame loop when stationary (0% idle CPU)
 * - Hidden on touch / mobile devices
 */
export function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pillRef = useRef(null);

  const mouse = useRef({ x: -100, y: -100 });
  const ring = useRef({ x: -100, y: -100 });
  const rafId = useRef(null);
  const hiddenRef = useRef(true);
  const hoveredRef = useRef(false);
  const labelRef = useRef('');
  const lastOverTargetRef = useRef(null);

  const [hovered, setHovered] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [clicking, setClicking] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [isTouchDevice, setIsTouchDevice] = useState(
    () =>
      typeof window === 'undefined' ||
      window.innerWidth < 1024 ||
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches)
  );
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    if (isTouchDevice || typeof document === 'undefined') return undefined;

    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, [isTouchDevice]);

  useEffect(() => {
    if (isTouchDevice || typeof window === 'undefined') return undefined;

    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsTouchDevice(true);
      return undefined;
    }

    let lastT = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      // Fast, responsive frame-rate-normalized follow (0.45 @ 60fps)
      const k = 1 - Math.pow(1 - 0.45, dt * 60);
      const dx = mouse.current.x - ring.current.x;
      const dy = mouse.current.y - ring.current.y;

      ring.current.x += dx * k;
      ring.current.y += dy * k;

      const posTransform = `translate3d(${ring.current.x.toFixed(2)}px, ${ring.current.y.toFixed(2)}px, 0)`;
      if (ringRef.current) {
        ringRef.current.style.transform = `${posTransform} translate3d(-50%, -50%, 0)`;
      }
      if (pillRef.current) {
        pillRef.current.style.transform = `${posTransform} translate3d(14px, 14px, 0)`;
      }

      if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
        ring.current.x = mouse.current.x;
        ring.current.y = mouse.current.y;
        rafId.current = null;
        return;
      }

      rafId.current = requestAnimationFrame(animate);
    };

    const wakeLoop = () => {
      if (rafId.current === null) {
        lastT = performance.now();
        rafId.current = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      mouse.current.x = x;
      mouse.current.y = y;

      // Snap on very first reveal so the ring never flies in from (-100, -100)
      if (hiddenRef.current) {
        ring.current.x = x;
        ring.current.y = y;
        hiddenRef.current = false;
        setHidden(false);
      }

      // 0ms hardware-speed update on the center dot
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate3d(-50%, -50%, 0)`;
      }

      wakeLoop();
    };

    const onTouchStart = () => {
      hiddenRef.current = true;
      setHidden(true);
      labelRef.current = '';
      setCursorLabel('');
    };

    const onMouseLeave = () => {
      hiddenRef.current = true;
      setHidden(true);
      labelRef.current = '';
      setCursorLabel('');
    };

    const onMouseEnter = () => {
      hiddenRef.current = false;
      setHidden(false);
    };

    const onMouseDown = () => setClicking(true);
    const onMouseUp = () => setClicking(false);

    const onPointerOver = (e) => {
      const targetEl = e.target;
      if (!(targetEl instanceof Element)) return;
      if (targetEl === lastOverTargetRef.current) return;
      lastOverTargetRef.current = targetEl;

      const cursorTarget = targetEl.closest('[data-cursor]');
      const nextLabel = cursorTarget?.getAttribute('data-cursor') || '';
      if (nextLabel !== labelRef.current) {
        labelRef.current = nextLabel;
        setCursorLabel(nextLabel);
      }

      const interactive = Boolean(
        targetEl.closest(
          'a, button, [role="button"], [role="switch"], [role="tab"], input, textarea, select, label, [tabindex]:not([tabindex="-1"]), .cursor-pointer, [onclick]'
        )
      );
      if (interactive !== hoveredRef.current) {
        hoveredRef.current = interactive;
        setHovered(interactive);
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('pointerover', onPointerOver, { passive: true });

    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('pointerover', onPointerOver);
      if (rafId.current !== null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, [isTouchDevice]);

  if (isTouchDevice) return null;

  const isVisible = !hidden;
  const hasLabel = Boolean(cursorLabel);
  const ringScale = clicking ? 0.78 : hovered ? 1.32 : 1;

  return (
    <>
      {/* GPU-composited fixed 36x36 outer ring (transform + opacity only — zero layout recalculation) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '9999px',
            border: hovered
              ? '1.5px solid transparent'
              : isDark
                ? '1.5px solid rgba(212,212,216,0.85)'
                : '1.5px solid rgba(24,24,27,0.8)',
            background: hovered
              ? isDark
                ? 'rgba(255,255,255,0.14)'
                : 'rgba(9,9,11,0.1)'
              : 'transparent',
            opacity: isVisible ? (hovered ? 1 : 0.72) : 0,
            transform: `scale(${ringScale})`,
            transition:
              'opacity 0.16s ease, transform 0.18s cubic-bezier(0.23,1,0.32,1), background-color 0.18s ease, border-color 0.18s ease',
          }}
        />
      </div>

      {/* Contextual pill badge floating beside the instant dot */}
      <div
        ref={pillRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform',
        }}
      >
        <div
          style={{
            padding: '5px 12px',
            borderRadius: '9999px',
            background: isDark ? '#ffffff' : '#09090b',
            color: isDark ? '#09090b' : '#ffffff',
            border: isDark ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(9,9,11,0.12)',
            boxShadow: isDark
              ? '0 6px 18px rgba(0,0,0,0.4)'
              : '0 6px 18px rgba(9,9,11,0.15)',
            opacity: isVisible && hasLabel ? 1 : 0,
            transform: isVisible && hasLabel ? `scale(${clicking ? 0.94 : 1})` : 'scale(0.85)',
            transformOrigin: 'top left',
            transition: 'opacity 0.14s ease, transform 0.16s cubic-bezier(0.23,1,0.32,1)',
          }}
        >
          <span className="block text-[10px] font-bold uppercase tracking-wider whitespace-nowrap leading-none">
            {cursorLabel}
          </span>
        </div>
      </div>

      {/* Zero-latency primary dot — ALWAYS visible so the pointer never lags behind the mouse */}
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
        }}
      >
        <div
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: isDark ? '#ffffff' : '#09090b',
            boxShadow: isDark ? '0 0 0 1.5px rgba(9,9,11,0.5)' : '0 0 0 1.5px rgba(255,255,255,0.75)',
            opacity: isVisible ? 1 : 0,
            transform: clicking ? 'scale(1.35)' : hovered ? 'scale(0.9)' : 'scale(1)',
            transition: 'opacity 0.15s ease, transform 0.15s cubic-bezier(0.23,1,0.32,1)',
          }}
        />
      </div>
    </>
  );
}
