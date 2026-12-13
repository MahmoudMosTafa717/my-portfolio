import { useRef } from 'react';
import { Briefcase, GraduationCap } from 'lucide-react';
import { EXPERIENCE_DATA, EDUCATION_DATA } from '../data/portfolioData';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { SplitText } from '../lib/gsapSplitText';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(MotionPathPlugin);

const TIMELINE_DATA = [
  { ...EDUCATION_DATA[0], type: 'education', position: 'right', icon: GraduationCap }, // ITI
  { ...EXPERIENCE_DATA[0], type: 'experience', position: 'left', icon: Briefcase }, // Web Masters
  { ...EXPERIENCE_DATA[1], type: 'experience', position: 'left', icon: Briefcase }, // iSchool
  { ...EXPERIENCE_DATA[2], type: 'experience', position: 'left', icon: Briefcase }, // Outlier
  { ...EXPERIENCE_DATA[3], type: 'experience', position: 'left', icon: Briefcase }, // EELU Training
  { ...EDUCATION_DATA[1], type: 'education', position: 'right', icon: GraduationCap } // CS
];

const DESKTOP_PATH_D =
  'M 60 0 C 90 125, 30 250, 60 375 C 90 500, 30 625, 60 750 C 80 875, 45 940, 60 1000';

function TimelineContent({ item, Icon }) {
  return (
    <>
      <div className="mb-1.5 text-xs font-mono tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
        {item.period}
      </div>
      <div className="flex items-center gap-2.5 mb-1.5">
        <Icon className="h-4 w-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white transition-colors duration-500">
          {item.role || item.degree}
        </h3>
      </div>
      <h4 className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-2.5 transition-colors duration-500 whitespace-nowrap overflow-hidden text-ellipsis" title={item.company || item.institution}>
        {item.company || item.institution}
      </h4>

      {item.points ? (
        <ul className="space-y-1.5">
          {item.points.map((point, i) => (
            <li key={i} className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm flex items-start gap-2 transition-colors duration-500">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600 transition-colors duration-500" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm transition-colors duration-500 whitespace-pre-line">
          {item.details}
        </p>
      )}
    </>
  );
}

export function Experience() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const timelineRef = useRef(null);
  const progressPathRef = useRef(null);
  const orbRef = useRef(null);
  const mobileLineRef = useRef(null);
  const dotRefs = useRef([]);

  const reducedMotion = prefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        dotRefs.current.forEach((dot) => {
          if (dot) dot.dataset.lit = 'true';
        });
        return;
      }

      // Header SplitText + ScrollTrigger
      if (headingRef.current) {
        const split = SplitText.create(headingRef.current, {
          type: 'words',
          mask: 'words',
        });

        split.words.forEach((word) => {
          if (word.closest('.text-gradient')) {
            word.classList.add(
              'bg-gradient-to-r',
              'from-zinc-950',
              'via-zinc-600',
              'to-zinc-400',
              'dark:from-white',
              'dark:via-zinc-300',
              'dark:to-zinc-500',
              'bg-clip-text',
              'text-transparent'
            );
          }
        });

        gsap.from(split.words, {
          yPercent: 115,
          opacity: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }

      const updateMilestoneDots = (progress) => {
        dotRefs.current.forEach((dot, i) => {
          if (!dot) return;
          const threshold = TIMELINE_DATA.length > 1 ? i / (TIMELINE_DATA.length - 1) : 0;
          const isLit = progress > 0.005 && progress >= threshold - 0.025;
          dot.dataset.lit = isLit ? 'true' : 'false';
        });
      };

      const mm = gsap.matchMedia();

      // Desktop Living SVG Timeline with MotionPathPlugin Orb
      mm.add('(min-width: 768px)', () => {
        const pathEl = progressPathRef.current;
        const orbEl = orbRef.current;
        if (!pathEl || !orbEl || !timelineRef.current) return;

        const pathLength = pathEl.getTotalLength();
        gsap.set(pathEl, {
          strokeDasharray: pathLength,
          strokeDashoffset: pathLength,
        });
        gsap.set(orbEl, { opacity: 0, scale: 0.7 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: timelineRef.current,
            start: 'top 70%',
            end: 'bottom 70%',
            scrub: 0.4,
            invalidateOnRefresh: true,
            onEnter: () => gsap.to(orbEl, { opacity: 1, scale: 1, duration: 0.25, overwrite: 'auto' }),
            onLeaveBack: () => {
              gsap.to(orbEl, { opacity: 0, scale: 0.7, duration: 0.2, overwrite: 'auto' });
              updateMilestoneDots(0);
            },
            onUpdate: (self) => updateMilestoneDots(self.progress),
          },
        });

        tl.to(
          pathEl,
          {
            strokeDashoffset: 0,
            duration: 1,
            ease: 'none',
          },
          0
        ).to(
          orbEl,
          {
            motionPath: {
              path: pathEl,
              align: pathEl,
              alignOrigin: [0.5, 0.5],
            },
            duration: 1,
            ease: 'none',
          },
          0
        );

        // Desktop card slide-ins
        const cards = gsap.utils.toArray('[data-timeline-card]', timelineRef.current);
        cards.forEach((card) => {
          const isLeft = card.dataset.position === 'left';
          gsap.from(card, {
            x: isLeft ? -48 : 48,
            y: 20,
            opacity: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 84%',
              once: true,
            },
          });
        });
      });

      // Mobile Vertical Progress Line
      mm.add('(max-width: 767px)', () => {
        if (!mobileLineRef.current || !timelineRef.current) return;

        gsap.fromTo(
          mobileLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top 70%',
              end: 'bottom 70%',
              scrub: 0.4,
              onUpdate: (self) => updateMilestoneDots(self.progress),
            },
          }
        );

        const cards = gsap.utils.toArray('[data-timeline-card]', timelineRef.current);
        cards.forEach((card) => {
          gsap.from(card, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          });
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative w-full overflow-x-clip py-14 md:py-20 bg-zinc-50 dark:bg-zinc-950/50 transition-colors duration-500"
    >
      {/* Subtle Monochrome Dotted & Topographic Contour Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-45 dark:opacity-30 [mask-image:radial-gradient(ellipse_80%_75%_at_50%_50%,#000_55%,transparent_100%)]"
          style={{
            backgroundImage: 'radial-gradient(rgba(113, 113, 122, 0.28) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <svg
          className="absolute inset-0 h-full w-full text-zinc-900/[0.04] dark:text-white/[0.04]"
          viewBox="0 0 1200 1000"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M-120,180 C240,80 420,300 760,200 C1020,120 1180,260 1320,190"
            stroke="currentColor"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-120,460 C220,360 480,580 820,470 C1040,395 1180,520 1320,450"
            stroke="currentColor"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M-120,760 C260,670 460,860 800,760 C1040,690 1180,820 1320,750"
            stroke="currentColor"
            strokeWidth="1.25"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6">

        <div className="mb-8 flex flex-col items-center text-center">
          <div>
            <h2
              ref={headingRef}
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tighter text-zinc-900 dark:text-white transition-colors duration-500"
            >
              Experience & <span className="text-gradient">Education</span>.
            </h2>
          </div>
        </div>

        <div ref={timelineRef} className="relative mx-auto py-6">
          {/* Desktop Living Sinusoidal SVG Timeline */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 1000"
            preserveAspectRatio="none"
            className="hidden md:block pointer-events-none absolute left-1/2 top-6 bottom-6 h-[calc(100%-3rem)] w-[120px] -translate-x-1/2 overflow-visible text-zinc-900 dark:text-white"
          >
            <path
              d={DESKTOP_PATH_D}
              fill="none"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
              className="stroke-zinc-200 dark:stroke-zinc-800 transition-colors duration-500"
            />
            <path
              id="desktop-timeline-path"
              ref={progressPathRef}
              d={DESKTOP_PATH_D}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ filter: 'drop-shadow(0 0 6px rgba(113, 113, 122, 0.35))' }}
            />
          </svg>

          {/* Desktop Glowing Energy Orb */}
          {!reducedMotion && (
            <div
              id="timeline-orb"
              ref={orbRef}
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute top-0 left-0 z-20 h-3.5 w-3.5 rounded-full bg-zinc-900 dark:bg-white ring-4 ring-zinc-900/15 dark:ring-white/20 shadow-[0_0_16px_4px_rgba(24,24,27,0.35)] dark:shadow-[0_0_18px_5px_rgba(255,255,255,0.45)]"
            />
          )}

          {/* Mobile Vertical Progress Line */}
          <div
            aria-hidden="true"
            className="md:hidden absolute left-6 top-6 bottom-6 w-px -translate-x-1/2 bg-zinc-200 dark:bg-zinc-800 transition-colors duration-500"
          />
          <div
            ref={mobileLineRef}
            aria-hidden="true"
            style={{ transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0)' }}
            className="md:hidden absolute left-6 top-6 bottom-6 w-[2px] -translate-x-1/2 origin-top bg-zinc-900 dark:bg-white shadow-[0_0_10px_rgba(24,24,27,0.3)] dark:shadow-[0_0_10px_rgba(255,255,255,0.35)]"
          />

          {TIMELINE_DATA.map((item, index) => {
            const isLeft = item.position === 'left';
            return (
              <div
                key={item.id + item.type}
                className={`relative flex flex-col md:flex-row md:items-center w-full mb-8 last:mb-0 group ${isLeft ? 'md:flex-row-reverse' : ''}`}
              >
                {/* Milestone Dot */}
                <div
                  ref={(el) => {
                    dotRefs.current[index] = el;
                  }}
                  data-lit={reducedMotion ? 'true' : 'false'}
                  className="group/dot absolute left-6 md:left-1/2 top-7 md:top-1/2 z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900 transition-all duration-500 data-[lit=true]:border-zinc-900 dark:data-[lit=true]:border-white data-[lit=true]:ring-4 data-[lit=true]:ring-zinc-900/15 dark:data-[lit=true]:ring-white/20 data-[lit=true]:shadow-[0_0_14px_rgba(24,24,27,0.3)] dark:data-[lit=true]:shadow-[0_0_16px_rgba(255,255,255,0.4)]"
                >
                  <div className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-600 transition-all duration-300 group-hover:scale-150 group-data-[lit=true]/dot:bg-zinc-900 dark:group-data-[lit=true]/dot:bg-white group-data-[lit=true]/dot:scale-125" />
                </div>

                {/* Empty Half (Desktop only) */}
                <div className="hidden md:block md:w-1/2" />

                {/* Content Half */}
                <div className={`w-full pl-14 md:pl-0 md:w-1/2 ${isLeft ? 'md:pr-12' : 'md:pl-12'}`}>
                  <div
                    data-timeline-card
                    data-position={item.position}
                    className="bezel-shell w-full"
                  >
                    <div className="bezel-core p-4 sm:p-5 text-left transition-colors duration-500">
                      <TimelineContent item={item} Icon={item.icon} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
