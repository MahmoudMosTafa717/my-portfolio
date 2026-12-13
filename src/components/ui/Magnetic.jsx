import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/gsap';

/**
 * Magnetic
 * - Subtle cursor-attracted magnetic pull on fine pointer devices
 * - Measures bounding box ONCE on mouseenter (zero getBoundingClientRect reflows during mousemove)
 * - Uses gsap.quickTo with elastic spring-back on mouseleave
 */
export function Magnetic({
  children,
  strength = 0.35,
  innerStrength = 0.16,
  className = '',
}) {
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (prefersReducedMotion()) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;

    const el = wrapperRef.current;
    if (!el) return undefined;

    const inner = el.firstElementChild;
    const quickConfig = { duration: 0.45, ease: 'power3.out' };
    const releaseConfig = { duration: 0.55, ease: 'elastic.out(1, 0.45)' };

    const xTo = gsap.quickTo(el, 'x', quickConfig);
    const yTo = gsap.quickTo(el, 'y', quickConfig);
    const innerXTo =
      inner && innerStrength ? gsap.quickTo(inner, 'x', quickConfig) : null;
    const innerYTo =
      inner && innerStrength ? gsap.quickTo(inner, 'y', quickConfig) : null;

    let centerX = 0;
    let centerY = 0;
    let hasBounds = false;

    const captureBounds = () => {
      const curX = Number(gsap.getProperty(el, 'x')) || 0;
      const curY = Number(gsap.getProperty(el, 'y')) || 0;
      const rect = el.getBoundingClientRect();
      centerX = rect.left - curX + rect.width / 2;
      centerY = rect.top - curY + rect.height / 2;
      hasBounds = true;
    };

    const onMouseEnter = () => {
      captureBounds();
    };

    const onMouseMove = (e) => {
      if (!hasBounds) captureBounds();
      const relX = e.clientX - centerX;
      const relY = e.clientY - centerY;

      xTo(relX * strength);
      yTo(relY * strength);

      if (innerXTo && innerYTo) {
        innerXTo(relX * innerStrength);
        innerYTo(relY * innerStrength);
      }
    };

    const onMouseLeave = () => {
      hasBounds = false;
      gsap.to(el, { x: 0, y: 0, ...releaseConfig, overwrite: 'auto' });
      if (inner && innerStrength) {
        gsap.to(inner, { x: 0, y: 0, ...releaseConfig, overwrite: 'auto' });
      }
    };

    el.addEventListener('mouseenter', onMouseEnter, { passive: true });
    el.addEventListener('mousemove', onMouseMove, { passive: true });
    el.addEventListener('mouseleave', onMouseLeave, { passive: true });

    return () => {
      el.removeEventListener('mouseenter', onMouseEnter);
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('mouseleave', onMouseLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'x,y' });
      if (inner) {
        gsap.killTweensOf(inner);
        gsap.set(inner, { clearProps: 'x,y' });
      }
    };
  }, [strength, innerStrength]);

  return (
    <div
      ref={wrapperRef}
      className={`inline-block ${className}`.trim()}
    >
      {children}
    </div>
  );
}
