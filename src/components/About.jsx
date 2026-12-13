import { useEffect, useRef } from 'react';
import { motion, useInView, useSpring, useTransform } from 'framer-motion';
import { PROFILE_DATA } from '../data/portfolioData';
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
} from '../lib/gsap';
import { SplitText } from '../lib/gsapSplitText';

function AnimatedCounter({ value }) {
  const numMatch = value.match(/(\d+)/);
  const num = numMatch ? parseInt(numMatch[0], 10) : 0;
  const suffix = value.replace(num.toString(), '');

  const reduced = prefersReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  const springValue = useSpring(reduced ? num : 0, {
    duration: 2200,
    bounce: 0,
    ease: [0.23, 1, 0.32, 1],
  });

  const displayValue = useTransform(springValue, (current) => Math.floor(current));

  useEffect(() => {
    if (reduced) {
      springValue.set(num);
      return;
    }
    if (inView) {
      springValue.set(num);
    }
  }, [inView, num, reduced, springValue]);

  return (
    <span ref={ref} className="inline-flex">
      <motion.span>{displayValue}</motion.span>
      {suffix && <span>{suffix}</span>}
    </span>
  );
}

function cacheSpotlightBounds(e) {
  e.currentTarget.__spotRect = e.currentTarget.getBoundingClientRect();
}

function handleSpotlightMove(e) {
  const el = e.currentTarget;
  const rect = el.__spotRect || (el.__spotRect = el.getBoundingClientRect());
  el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  el.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function clearSpotlightBounds(e) {
  e.currentTarget.__spotRect = null;
}

export function About() {
  const sectionRef = useRef(null);
  const shellRef = useRef(null);
  const headingRef = useRef(null);
  const bioRef = useRef(null);
  const bioWords = PROFILE_DATA.intro.split(' ');
  const isReducedMotion = prefersReducedMotion();

  useGSAP(
    () => {
      const wordNodes = bioRef.current ? bioRef.current.querySelectorAll('.about-word') : [];

      if (prefersReducedMotion()) {
        if (wordNodes.length) {
          gsap.set(wordNodes, { opacity: 1 });
        }
        return;
      }

      const headingSplit = SplitText.create(headingRef.current, {
        type: 'lines,words',
        mask: 'lines',
      });

      headingSplit.words.forEach((word) => {
        if (word.closest('.text-gradient')) {
          word.classList.add('text-gradient');
        }
      });

      if (shellRef.current) {
        gsap.from(shellRef.current, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: shellRef.current,
            start: 'top 90%',
            once: true,
          },
        });
      }

      gsap.from(headingSplit.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.8,
        stagger: 0.045,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      if (wordNodes.length) {
        gsap.fromTo(
          wordNodes,
          { opacity: 0.25 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: 'none',
            scrollTrigger: {
              trigger: bioRef.current,
              start: 'top 85%',
              end: 'bottom 58%',
              scrub: 0.6,
            },
          }
        );
      }

      const statCards = gsap.utils.toArray('.about-stat-card', sectionRef.current);
      if (statCards.length) {
        gsap.from(statCards, {
          scale: 0.95,
          y: 16,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: statCards[0],
            start: 'top 90%',
            once: true,
          },
        });
      }

      return () => {
        headingSplit?.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <div id="about" ref={sectionRef} className="h-full scroll-mt-24">
      <div ref={shellRef} className="bezel-shell h-full">
        <div
          onMouseEnter={cacheSpotlightBounds}
          onMouseMove={handleSpotlightMove}
          onMouseLeave={clearSpotlightBounds}
          className="bezel-core spotlight-card h-full p-5 sm:p-6 flex flex-col justify-between gap-6 transition-colors duration-500"
        >
          {/* Text Content */}
          <div className="relative z-10 space-y-3">
            <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
              01 / ABOUT ME
            </span>
            <h2
              ref={headingRef}
              className="text-xl sm:text-2xl font-bold tracking-tight leading-snug text-zinc-900 dark:text-white transition-colors duration-500"
            >
              Engineering at the intersection of{' '}
              <span className="text-gradient">performance</span> and{' '}
              <span className="text-gradient">design.</span>
            </h2>
            <p
              ref={bioRef}
              className="text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 transition-colors duration-500"
            >
              {bioWords.map((word, idx) => (
                <span
                  key={idx}
                  className={isReducedMotion ? 'about-word' : 'about-word opacity-25'}
                >
                  {word}
                  {idx < bioWords.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>
          </div>

          {/* Compact 2x2 Stats Grid */}
          <div className="relative z-10 grid grid-cols-2 gap-3">
            {PROFILE_DATA.stats.map((stat) => (
              <div
                key={stat.label}
                onMouseEnter={cacheSpotlightBounds}
                onMouseMove={handleSpotlightMove}
                onMouseLeave={clearSpotlightBounds}
                className="about-stat-card spotlight-card group/stat relative overflow-hidden flex flex-col justify-center p-3.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 dark:border-zinc-800/80 dark:bg-zinc-950/50 transition-colors duration-300 hover:border-zinc-400 dark:hover:border-zinc-600"
              >
                <span className="relative z-10 text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white transition-colors duration-500">
                  <AnimatedCounter value={stat.value} />
                </span>
                <span className="relative z-10 mt-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 transition-colors duration-500">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
