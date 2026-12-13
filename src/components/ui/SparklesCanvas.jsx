import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/gsap';

const REPULSE_RADIUS = 115;

function shouldDisableSparkles() {
  if (typeof window === 'undefined') return true;
  if (prefersReducedMotion()) return true;
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    return true;
  }
  return false;
}

function createParticles(count) {
  const particles = [];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.008 + Math.random() * 0.014; // normalized units per second
    particles.push({
      nx: Math.random(),
      ny: Math.random(),
      dvx: Math.cos(angle) * speed,
      dvy: Math.sin(angle) * speed,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      size: 1.2 + Math.random() * 1.8, // 1.2px – 3.0px
      isDiamond: i % 3 === 0,
      baseAlpha: 0.2 + Math.random() * 0.28,
      twinkleSpeed: 1.1 + Math.random() * 1.8,
      twinklePhase: Math.random() * Math.PI * 2,
      boost: 0,
      fallbackAngle: (i * 2.39996) % (Math.PI * 2),
    });
  }
  return particles;
}

function drawDiamondStar(ctx, x, y, radius) {
  const inner = radius * 0.28;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + inner, y - inner, x + radius, y);
  ctx.quadraticCurveTo(x + inner, y + inner, x, y + radius);
  ctx.quadraticCurveTo(x - inner, y + inner, x - radius, y);
  ctx.quadraticCurveTo(x - inner, y - inner, x, y - radius);
  ctx.closePath();
  ctx.fill();
}

export function SparklesCanvas({ count = 34, className = '' }) {
  const canvasRef = useRef(null);
  const [disabled, setDisabled] = useState(() => shouldDisableSparkles());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncAvailability = () => {
      setDisabled(mqCoarse.matches || mqMotion.matches);
    };

    syncAvailability();
    mqCoarse.addEventListener('change', syncAvailability);
    mqMotion.addEventListener('change', syncAvailability);

    return () => {
      mqCoarse.removeEventListener('change', syncAvailability);
      mqMotion.removeEventListener('change', syncAvailability);
    };
  }, []);

  useEffect(() => {
    if (disabled) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let disposed = false;
    let isVisible = true;
    let isDark = document.documentElement.classList.contains('dark');
    let width = 0;
    let height = 0;

    const particles = createParticles(count);
    const pointer = { x: 0, y: 0, active: false };

    let docLeft = 0;
    let docTop = 0;

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      docLeft = rect.left + window.scrollX;
      docTop = rect.top + window.scrollY;

      const pixelW = Math.max(1, Math.round(width));
      const pixelH = Math.max(1, Math.round(height));
      if (canvas.width !== pixelW || canvas.height !== pixelH) {
        canvas.width = pixelW;
        canvas.height = pixelH;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    updateSize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateSize())
        : null;
    if (resizeObserver) {
      resizeObserver.observe(canvas);
    }

    const themeObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            isDark = document.documentElement.classList.contains('dark');
          })
        : null;
    if (themeObserver) {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    const onPointerMove = (e) => {
      if (!isVisible) return;
      const localX = e.clientX - (docLeft - window.scrollX);
      const localY = e.clientY - (docTop - window.scrollY);
      const inside =
        localX >= 0 &&
        localX <= width &&
        localY >= 0 &&
        localY <= height;

      if (inside) {
        pointer.x = localX;
        pointer.y = localY;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    const syncDocOffsets = () => {
      const rect = canvas.getBoundingClientRect();
      docLeft = rect.left + window.scrollX;
      docTop = rect.top + window.scrollY;
    };
    window.addEventListener('resize', syncDocOffsets, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let lastRectSync = lastTime;
    const startTime = lastTime;

    const render = (now) => {
      if (disposed) return;
      if (!isVisible) {
        rafId = 0;
        return;
      }

      if (now - lastRectSync > 600) {
        lastRectSync = now;
        syncDocOffsets();
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      ctx.clearRect(0, 0, width, height);

      const damping = Math.exp(-5.0 * dt);
      const springK = 3.8;
      const boostDecay = Math.exp(-5.0 * dt);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        // Lazy ambient drift across the section
        p.nx += p.dvx * dt;
        p.ny += p.dvy * dt;
        if (p.nx < -0.03) p.nx = 1.03;
        else if (p.nx > 1.03) p.nx = -0.03;
        if (p.ny < -0.03) p.ny = 1.03;
        else if (p.ny > 1.03) p.ny = -0.03;

        const baseX = p.nx * width;
        const baseY = p.ny * height;
        const curX = baseX + p.ox;
        const curY = baseY + p.oy;

        let targetBoost = 0;
        if (pointer.active) {
          const dx = curX - pointer.x;
          const dy = curY - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < REPULSE_RADIUS * REPULSE_RADIUS) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / REPULSE_RADIUS;
            const ux = dist > 0.5 ? dx / dist : Math.cos(p.fallbackAngle);
            const uy = dist > 0.5 ? dy / dist : Math.sin(p.fallbackAngle);

            const push = falloff * 1100 * dt;
            p.vx += ux * push;
            p.vy += uy * push;
            targetBoost = falloff;
          }
        }

        // Smooth spring return + velocity damping
        p.vx += -p.ox * springK * dt;
        p.vy += -p.oy * springK * dt;
        p.vx *= damping;
        p.vy *= damping;

        p.ox += p.vx * dt;
        p.oy += p.vy * dt;

        p.boost = Math.max(p.boost * boostDecay, targetBoost);

        const drawX = baseX + p.ox;
        const drawY = baseY + p.oy;

        const twinkle =
          0.65 + 0.35 * Math.sin(elapsed * p.twinkleSpeed + p.twinklePhase);
        const alpha = Math.min(
          0.95,
          p.baseAlpha * twinkle + p.boost * (isDark ? 0.55 : 0.44)
        );
        const drawSize = p.size * (1 + p.boost * 0.35);

        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
          : `rgba(24, 24, 27, ${alpha.toFixed(3)})`;

        if (p.isDiamond) {
          drawDiamondStar(ctx, drawX, drawY, drawSize * 1.45);
        } else {
          ctx.beginPath();
          ctx.arc(drawX, drawY, drawSize * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!disposed && !rafId && isVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = Boolean(entries[0]?.isIntersecting);
              isVisible = visible;
              if (visible) {
                startLoop();
              } else if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            },
            { threshold: 0.02 }
          )
        : null;
    if (intersectionObserver) {
      intersectionObserver.observe(canvas);
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (isVisible) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (themeObserver) themeObserver.disconnect();
      if (intersectionObserver) intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', syncDocOffsets);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [count, disabled]);

  if (disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`.trim()}
    />
  );
}

export default SparklesCanvas;
