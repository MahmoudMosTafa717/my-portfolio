import { Suspense, lazy, useState, useEffect, useRef } from 'react';
import { Github, Linkedin, FileText } from 'lucide-react';
import { PROFILE_DATA } from '../data/portfolioData';
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
} from '../lib/gsap';
import { Magnetic } from './ui/Magnetic';
import { SparklesCanvas } from './ui/SparklesCanvas';
import { WebGLPortrait } from './WebGLPortrait';

const CvModal = lazy(() => import('./CvModal').then((m) => ({ default: m.CvModal })));

function isCoarseOrMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 1024 || Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
}

function TypewriterText({ text }) {
  const skipTyping = prefersReducedMotion() || isCoarseOrMobileViewport();
  const [displayedText, setDisplayedText] = useState(() => (skipTyping ? text : ''));
  const [isTyping, setIsTyping] = useState(() => !skipTyping);

  useEffect(() => {
    if (prefersReducedMotion() || isCoarseOrMobileViewport()) {
      setDisplayedText(text);
      setIsTyping(false);
      return undefined;
    }

    let isCancelled = false;
    let timeoutId;
    let currentIndex = 0;
    setDisplayedText('');
    setIsTyping(true);

    const typeNextChar = () => {
      if (isCancelled) return;
      if (currentIndex < text.length) {
        currentIndex++;
        setDisplayedText(text.slice(0, currentIndex));
        const randomDelay = Math.random() * 50 + 50;
        timeoutId = setTimeout(typeNextChar, randomDelay);
      } else {
        setIsTyping(false);
      }
    };

    timeoutId = setTimeout(typeNextChar, 300);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [text]);

  return (
    <span className="inline-grid align-baseline text-zinc-950 dark:text-white font-semibold">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
        {text}
        <span className="inline-block w-[4px]" />
      </span>
      <span className="col-start-1 row-start-1 inline-flex items-center whitespace-nowrap">
        {displayedText}
        <span
          aria-hidden="true"
          className={`inline-block w-[2px] h-[1em] ml-[2px] bg-zinc-900 dark:bg-white translate-y-[1px] ${
            isTyping ? 'animate-pulse opacity-100' : 'opacity-0'
          }`}
        />
      </span>
    </span>
  );
}

export function Hero({ introReady = true }) {
  const [isCvOpen, setIsCvOpen] = useState(false);

  const sectionRef = useRef(null);
  const pillRef = useRef(null);
  const scrambleRef = useRef(null);
  const headingRef = useRef(null);
  const subheadlineRef = useRef(null);
  const ctasRef = useRef(null);
  const portraitWrapRef = useRef(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const entranceTargets = [
        pillRef.current,
        headingRef.current,
        subheadlineRef.current,
        ctasRef.current,
        portraitWrapRef.current,
      ].filter(Boolean);

      gsap.set(entranceTargets, { opacity: 1 });

      if (reduced) {
        gsap.set(entranceTargets, { y: 0, scale: 1, clearProps: 'transform' });
        if (scrambleRef.current) {
          scrambleRef.current.textContent = PROFILE_DATA.titles[0];
        }
        return undefined;
      }

      if (!introReady) {
        return undefined;
      }

      const isCoarseOrNarrow =
        typeof window !== 'undefined' &&
        (window.innerWidth < 1024 || window.matchMedia?.('(pointer: coarse)')?.matches);

      let cancelled = false;

      if (!isCoarseOrNarrow) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          pillRef.current,
          { y: 10 },
          { y: 0, duration: 0.45 }
        )
          .fromTo(
            headingRef.current,
            { y: 12 },
            { y: 0, duration: 0.55, ease: 'power4.out' },
            '-=0.3'
          )
          .fromTo(
            subheadlineRef.current,
            { y: 10 },
            { y: 0, duration: 0.5 },
            '-=0.4'
          )
          .fromTo(
            ctasRef.current,
            { y: 10 },
            { y: 0, duration: 0.45 },
            '-=0.35'
          );
      }

      // Cycling ScrambleTextPlugin badge across PROFILE_DATA.titles every 3.2s
      const titles = PROFILE_DATA.titles;
      let titleIndex = 0;
      let cycleCall = null;
      let scramblePluginLoaded = false;

      const cycleTitle = async () => {
        if (cancelled) return;
        titleIndex = (titleIndex + 1) % titles.length;

        if (!scramblePluginLoaded) {
          try {
            const { ScrambleTextPlugin } = await import('gsap/ScrambleTextPlugin');
            if (cancelled) return;
            gsap.registerPlugin(ScrambleTextPlugin);
            scramblePluginLoaded = true;
          } catch {
            // Fallback to plain swap below if dynamic import fails
          }
        }

        if (scrambleRef.current) {
          if (scramblePluginLoaded) {
            gsap.to(scrambleRef.current, {
              duration: 0.85,
              scrambleText: {
                text: titles[titleIndex],
                chars: 'XO01/*#<>',
                speed: 0.45,
              },
              ease: 'none',
            });
          } else {
            scrambleRef.current.textContent = titles[titleIndex];
          }
        }
        if (!cancelled) {
          cycleCall = gsap.delayedCall(3.2, cycleTitle);
        }
      };

      if (titles.length > 1) {
        cycleCall = gsap.delayedCall(3.2, cycleTitle);
      }

      // Gentle ScrollTrigger parallax drift on the portrait wrapper
      if (portraitWrapRef.current && sectionRef.current) {
        gsap.to(portraitWrapRef.current, {
          y: -40,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      return () => {
        cancelled = true;
        cycleCall?.kill();
      };
    },
    { scope: sectionRef, dependencies: [introReady] }
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-[82dvh] w-full items-center justify-center overflow-hidden pt-28 sm:pt-24 pb-10"
    >
      {/* Subtle Monochrome Architectural Hairline Grid, Diffused Aura & Interactive Sparkles */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-35 dark:opacity-25 [mask-image:radial-gradient(ellipse_78%_68%_at_50%_46%,#000_50%,transparent_100%)]"
        >
          <div
            className="bg-grid-drift absolute -inset-12"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(113, 113, 122, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(113, 113, 122, 0.22) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="absolute h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(161,161,170,0.22)_0%,transparent_68%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.06)_0%,transparent_68%)]"
            style={{ transform: 'translate(-22%, -18%)' }}
          />
          <div
            className="absolute h-[440px] w-[440px] rounded-full bg-[radial-gradient(circle,rgba(161,161,170,0.20)_0%,transparent_68%)] dark:bg-[radial-gradient(circle,rgba(255,255,255,0.05)_0%,transparent_68%)]"
            style={{ transform: 'translate(26%, 24%)' }}
          />
        </div>
      </div>

      <SparklesCanvas count={34} />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 md:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left">
            {/* Top Status Pill */}
            <div
              ref={pillRef}
              className="mb-5 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-zinc-200/80 bg-white/95 md:bg-white/80 px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm md:backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/95 md:dark:bg-zinc-900/75 dark:text-zinc-400"
            >
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-900 opacity-75 dark:bg-white" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-zinc-900 dark:bg-white" />
              </span>
              <span className="whitespace-nowrap">Open to Full-Stack Roles ·</span>
              <span
                ref={scrambleRef}
                className="font-semibold text-zinc-900 dark:text-white whitespace-nowrap"
              >
                {PROFILE_DATA.titles[0]}
              </span>
            </div>

            {/* Compact Editorial Headline */}
            <h1
              ref={headingRef}
              className="mb-4 text-4xl font-extrabold tracking-tighter leading-[1.08] text-zinc-950 dark:text-white sm:text-5xl lg:text-[3.4rem] transition-colors duration-500"
            >
              Building premium <br className="hidden sm:block" />
              <span className="hero-silver-gradient bg-gradient-to-r from-zinc-950 via-zinc-600 to-zinc-400 dark:from-white dark:via-zinc-300 dark:to-zinc-500 bg-clip-text text-transparent">
                digital experiences.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              ref={subheadlineRef}
              className="mb-7 max-w-xl text-sm sm:text-base font-medium leading-relaxed text-zinc-600 dark:text-zinc-400 transition-colors duration-500"
            >
              Hi, I&apos;m <TypewriterText text={PROFILE_DATA.name} />.<br /> A Full-Stack Software Engineer who builds production-ready web applications with the <span className="text-zinc-950 dark:text-white font-semibold">React ecosystem</span>, <span className="text-zinc-950 dark:text-white font-semibold">Angular</span>, <span className="text-zinc-950 dark:text-white font-semibold">Node.js &amp; Express</span> — and brings them to life with <span className="text-zinc-950 dark:text-white font-semibold">AI integration</span>.
            </p>

            {/* Compact CTAs Row */}
            <div
              ref={ctasRef}
              className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start"
            >
              {/* LinkedIn Button */}
              <Magnetic strength={0.35} className="w-full sm:w-auto">
                <a
                  href={PROFILE_DATA.contact.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Connect"
                  className="group flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-xs sm:text-sm font-semibold text-zinc-700 shadow-sm transition-all duration-300 ease-[var(--ease-ui)] hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-950 active:scale-[0.97] dark:border-zinc-800 dark:bg-transparent dark:text-zinc-300 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-white"
                >
                  <Linkedin className="h-3.5 w-3.5 shrink-0 text-[#0A66C2] transition-transform duration-300 group-hover:scale-110" />
                  <span className="whitespace-nowrap">LinkedIn</span>
                </a>
              </Magnetic>

              {/* Featured Monochrome Review CV Button */}
              <Magnetic strength={0.35} className="w-full sm:w-auto">
                <div className="group relative w-full sm:w-auto">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-zinc-400 via-zinc-700 to-zinc-950 opacity-55 blur-sm transition-all duration-500 group-hover:opacity-90 group-hover:blur-md dark:from-zinc-600 dark:via-white dark:to-zinc-400"
                  />

                  <button
                    type="button"
                    onClick={() => setIsCvOpen(true)}
                    data-cursor="Preview CV"
                    className="relative flex h-11 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-zinc-950 px-4 text-xs sm:text-sm font-bold text-white shadow-lg transition-all duration-300 ease-[var(--ease-ui)] hover:bg-zinc-800 active:scale-[0.97] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 cursor-pointer"
                  >
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75 dark:bg-zinc-950" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-white dark:bg-zinc-950" />
                    </span>

                    <span className="whitespace-nowrap font-bold">Review CV</span>

                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 dark:bg-zinc-950/10 dark:text-zinc-950">
                      <FileText className="h-3 w-3" />
                    </div>
                  </button>
                </div>
              </Magnetic>

              {/* GitHub Button */}
              <Magnetic strength={0.35} className="w-full sm:w-auto">
                <a
                  href={PROFILE_DATA.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Codebase"
                  className="group flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-xs sm:text-sm font-semibold text-zinc-700 shadow-sm transition-all duration-300 ease-[var(--ease-ui)] hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-950 active:scale-[0.97] dark:border-zinc-800 dark:bg-transparent dark:text-zinc-300 dark:shadow-none dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-white"
                >
                  <Github className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                  <span className="whitespace-nowrap">GitHub</span>
                </a>
              </Magnetic>
            </div>
          </div>

          {/* Right Editorial Column */}
          <div className="lg:col-span-5 flex justify-center">
            <div ref={portraitWrapRef} className="w-full max-w-md will-change-transform">
              <WebGLPortrait />
            </div>
          </div>
        </div>
      </div>

      {/* Embedded CV Modal */}
      {isCvOpen && (
        <Suspense fallback={null}>
          <CvModal isOpen={isCvOpen} onClose={() => setIsCvOpen(false)} />
        </Suspense>
      )}
    </section>
  );
}
