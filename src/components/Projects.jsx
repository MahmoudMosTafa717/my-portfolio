import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Github, Video } from 'lucide-react';
import { PROJECTS_DATA, PROFILE_DATA } from '../data/portfolioData';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { SplitText } from '../lib/gsapSplitText';
import { Magnetic } from './ui/Magnetic';
import { VideoModal } from './VideoModal';

function ProjectActions({ project, onOpenVideo, isInteractive = true }) {
  const inactiveTabIndex = isInteractive ? undefined : -1;

  return (
    <div className="relative z-10 flex flex-wrap items-center gap-2.5 sm:gap-3">
      {project.demo && (
        <Magnetic strength={0.3} innerStrength={0}>
          <a
            href={project.demo}
            target="_blank"
            rel="noreferrer"
            tabIndex={inactiveTabIndex}
            data-cursor="Launch App"
            className="group flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white transition-all duration-300 ease-[var(--ease-ui)] hover:bg-zinc-800 active:scale-[0.97] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            <span>Live Demo</span>
            <div className="btn-icon-wrapper h-5 w-5 bg-white/15 dark:bg-black/10">
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </div>
          </a>
        </Magnetic>
      )}
      {project.video && (
        <Magnetic strength={0.3}>
          <button
            type="button"
            tabIndex={inactiveTabIndex}
            onClick={() => onOpenVideo({ src: project.video, title: project.title })}
            aria-label={`Watch ${project.title} demo video`}
            data-cursor="Watch Demo"
            className="group flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-300 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 shadow-sm transition-all duration-300 ease-[var(--ease-ui)] hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-900 active:scale-[0.97] dark:border-zinc-800 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <Video
              className="h-3.5 w-3.5 text-zinc-900 transition-transform duration-300 group-hover:scale-110 dark:text-white"
              aria-hidden="true"
            />
            <span>Demo Video</span>
          </button>
        </Magnetic>
      )}
      {project.github && (
        <Magnetic strength={0.3}>
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer"
            tabIndex={inactiveTabIndex}
            aria-label={`View ${project.title} source code on GitHub`}
            data-cursor="Source"
            className="group flex items-center justify-center rounded-full border border-zinc-200 bg-transparent p-2.5 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
          </a>
        </Magnetic>
      )}
    </div>
  );
}

export function Projects() {
  const [activeVideo, setActiveVideo] = useState(null); // { src, title }
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() => prefersReducedMotion());

  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const subtitleRef = useRef(null);
  const pinRef = useRef(null);
  const stRef = useRef(null);
  const progressBarRef = useRef(null);
  const exploreRef = useRef(null);
  const bgDriftRef = useRef(null);
  const layerRefs = useRef([]);
  const mediaRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useGSAP(
    () => {
      if (reducedMotion) return undefined;

      // Section Header SplitText + ScrollTrigger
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

      if (subtitleRef.current) {
        gsap.from(subtitleRef.current, {
          y: 20,
          opacity: 0,
          duration: 0.7,
          delay: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }

      // Scroll-scrubbed monochrome architectural background parallax (0% CPU when idle)
      if (bgDriftRef.current) {
        gsap.to(bgDriftRef.current, {
          yPercent: -6,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Desktop Pinned In-Place Curtain Stage (>= 1024px)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (!pinRef.current) return undefined;

        const layers = layerRefs.current.filter(Boolean);
        const mediaLayers = mediaRefs.current.filter(Boolean);
        const totalTransitions = PROJECTS_DATA.length - 1;

        layers.forEach((layer, idx) => {
          gsap.set(layer, {
            clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
          });
        });

        mediaLayers.forEach((media, idx) => {
          gsap.set(media, {
            scale: idx === 0 ? 1 : 1.06,
          });
        });

        const tl = gsap.timeline({ paused: true });

        for (let i = 1; i <= totalTransitions; i += 1) {
          if (layers[i]) {
            tl.fromTo(
              layers[i],
              { clipPath: 'inset(100% 0% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 },
              i - 1
            );
          }
          if (mediaLayers[i]) {
            tl.fromTo(
              mediaLayers[i],
              { scale: 1.06 },
              { scale: 1, ease: 'none', duration: 1 },
              i - 1
            );
          }
        }

        stRef.current = ScrollTrigger.create({
          trigger: pinRef.current,
          start: 'center center',
          end: () => `+=${totalTransitions * 520}`,
          pin: true,
          scrub: 0.2,
          snap: {
            snapTo: 1 / totalTransitions,
            duration: { min: 0.14, max: 0.28 },
            delay: 0.04,
            ease: 'power2.out',
          },
          anticipatePin: 1,
          animation: tl,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
            const nextIdx = Math.min(
              totalTransitions,
              Math.round(self.progress * totalTransitions)
            );
            setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
          },
        });

        return () => {
          stRef.current = null;
        };
      });

      if (exploreRef.current) {
        gsap.from(exploreRef.current, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: exploreRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const scrollToProject = (index) => {
    const st = stRef.current;
    if (!st) return;
    const targetY = st.start + (st.end - st.start) * (index / (PROJECTS_DATA.length - 1));
    if (window.__lenis) {
      window.__lenis.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const activeProject = PROJECTS_DATA[activeIndex] || PROJECTS_DATA[0];
  const activeNumber = String(activeIndex + 1).padStart(2, '0');

  return (
    <section id="projects" ref={sectionRef} className="relative w-full overflow-x-clip py-14 md:py-20">
      {/* Subtle Monochrome Architectural Diagonal Grid / Contour Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_88%)]"
      >
        <div
          ref={bgDriftRef}
          className="absolute -inset-[8%] h-[116%] w-[116%] will-change-transform"
        >
          <svg
            className="h-full w-full text-zinc-300 dark:text-zinc-800"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="projects-arch-grid"
                width="64"
                height="64"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(35)"
              >
                <path
                  d="M 64 0 L 0 0 0 64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.75"
                  strokeOpacity="0.55"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="1.25"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#projects-arch-grid)" />
          </svg>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {/* Compact Monochrome Section Header */}
        <div className="mb-10 flex flex-col items-center text-center lg:mb-8">
          <div>
            <h2
              ref={headingRef}
              className="text-2xl font-extrabold tracking-tighter sm:text-3xl md:text-4xl"
            >
              Featured <span className="text-gradient">Work</span>.
            </h2>
            <p
              ref={subtitleRef}
              className="mt-2.5 max-w-xl text-sm text-zinc-600 dark:text-zinc-400 sm:text-base"
            >
              Selected projects demonstrating scalable architecture, modern frontend patterns, and AI integrations.
            </p>
          </div>
        </div>

        {/* Desktop Pinned In-Place Curtain Stage (>= 1024px & !reducedMotion) */}
        <div
          ref={pinRef}
          className={
            reducedMotion
              ? 'hidden'
              : 'hidden lg:flex min-h-[540px] h-[76vh] max-h-[660px] items-center'
          }
        >
          <div className="grid w-full grid-cols-12 items-center gap-8">
            {/* Left Column: Index Rail + Active Project Info */}
            <div className="col-span-5 flex flex-col justify-center">
              {/* Clickable 01-05 Index Rail + Continuous Progress Bar */}
              <div className="mb-6">
                <div
                  className="mb-3 flex items-center gap-2"
                  role="tablist"
                  aria-label="Featured project selector"
                >
                  {PROJECTS_DATA.map((project, idx) => {
                    const num = String(idx + 1).padStart(2, '0');
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Jump to project ${num}: ${project.title}`}
                        onClick={() => scrollToProject(idx)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold tracking-tight transition-all duration-300 ease-[var(--ease-ui)] ${
                          isActive
                            ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                            : 'border border-zinc-200 bg-white/60 text-zinc-500 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    ref={progressBarRef}
                    className="h-full w-full origin-left bg-zinc-900 will-change-transform dark:bg-white"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
              </div>

              {/* Active Project Info (CSS stacked grid prevents AnimatePresence mode="wait" desync) */}
              <div className="grid min-h-[290px] items-start xl:min-h-[310px]">
                {PROJECTS_DATA.map((project, idx) => {
                  const num = String(idx + 1).padStart(2, '0');
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={project.id}
                      aria-hidden={!isActive}
                      className={`[grid-area:1/1] flex flex-col transition-all duration-300 ease-[var(--ease-ui)] ${
                        isActive
                          ? 'relative z-10 translate-y-0 opacity-100 pointer-events-auto'
                          : 'z-0 translate-y-2 opacity-0 pointer-events-none select-none'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none select-none -mb-2 bg-gradient-to-b from-zinc-900/25 to-zinc-400/10 bg-clip-text text-5xl font-black leading-none tracking-tighter text-transparent dark:from-white/30 dark:to-zinc-600/10"
                      >
                        {num}
                      </span>

                      <h3 className="relative z-10 mb-2.5 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white xl:text-3xl">
                        {project.title}
                      </h3>

                      <p className="relative z-10 mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 xl:text-base">
                        {project.description}
                      </p>

                      <div className="relative z-10 mb-5 flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-zinc-200 bg-white/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <ProjectActions
                        project={project}
                        onOpenVideo={setActiveVideo}
                        isInteractive={isActive}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Double-Bezel Curtain Wipe Visual Stage */}
            <div className="col-span-7">
              <div className="bezel-shell" data-cursor="Preview">
                <div className="bezel-core group relative aspect-video w-full overflow-hidden">
                  {PROJECTS_DATA.map((project, idx) => (
                    <div
                      key={project.id}
                      ref={(el) => {
                        layerRefs.current[idx] = el;
                      }}
                      style={{
                        zIndex: idx + 1,
                        clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                      }}
                      className="absolute inset-0 h-full w-full overflow-hidden will-change-[clip-path]"
                    >
                      <div
                        ref={(el) => {
                          mediaRefs.current[idx] = el;
                        }}
                        style={{
                          transform: idx === 0 ? 'scale(1)' : 'scale(1.06)',
                        }}
                        className={`h-full w-full will-change-transform ${
                          /diagnotech/i.test(project.title) ? 'origin-top-left' : 'origin-center'
                        }`}
                      >
                        <picture className="block h-full w-full">
                          <source
                            srcSet={project.image.replace(/\.(png|jpg|jpeg)$/i, '.webp')}
                            type="image/webp"
                          />
                          <img
                            src={project.image}
                            alt={project.title}
                            width="800"
                            height="450"
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            className={`h-full w-full object-cover ${
                              /diagnotech/i.test(project.title) ? 'object-left-top' : 'object-center'
                            } transition-transform duration-700 ease-[var(--ease-ui)] group-hover:scale-105`}
                          />
                        </picture>
                      </div>
                    </div>
                  ))}

                  {/* Interactive hoverImage swap for active project (e.g. FinTracker) */}
                  {activeProject?.hoverImage && (
                    <picture
                      key={`hover-${activeProject.id}`}
                      style={{ zIndex: PROJECTS_DATA.length + 2 }}
                      className="pointer-events-none absolute inset-0 block h-full w-full opacity-0 transition-opacity duration-500 ease-[var(--ease-ui)] group-hover:opacity-100"
                    >
                      <source
                        srcSet={activeProject.hoverImage.replace(/\.(png|jpg|jpeg)$/i, '.webp')}
                        type="image/webp"
                      />
                      <img
                        src={activeProject.hoverImage}
                        alt={`${activeProject.title} preview`}
                        width="800"
                        height="450"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-ui)] group-hover:scale-105"
                      />
                    </picture>
                  )}

                  {/* Subtle hover vignette */}
                  <div
                    style={{ zIndex: PROJECTS_DATA.length + 3 }}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet (< 1024px) + Reduced Motion Clean Vertical Stack */}
        <div className={reducedMotion ? 'flex flex-col gap-10' : 'lg:hidden flex flex-col gap-10'}>
          {PROJECTS_DATA.map((project, index) => {
            const editorialIndex = String(index + 1).padStart(2, '0');

            return (
              <div
                key={project.id}
                className="flex flex-col gap-5 rounded-3xl border border-zinc-200/80 bg-white/40 p-4 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/40 sm:p-5"
              >
                <div className="bezel-shell" data-cursor="Preview">
                  <div className="bezel-core group relative aspect-video w-full overflow-hidden">
                    <picture className="block h-full w-full">
                      <source
                        srcSet={project.image.replace(/\.(png|jpg|jpeg)$/i, '.webp')}
                        type="image/webp"
                      />
                      <img
                        src={project.image}
                        alt={project.title}
                        width="800"
                        height="450"
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover ${
                          /diagnotech/i.test(project.title) ? 'object-left-top' : 'object-center'
                        } transition-all duration-700 ease-[var(--ease-ui)] ${
                          project.hoverImage
                            ? 'group-hover:opacity-0 group-hover:scale-105'
                            : 'group-hover:scale-105'
                        }`}
                      />
                    </picture>
                    {project.hoverImage && (
                      <picture className="pointer-events-none block">
                        <source
                          srcSet={project.hoverImage.replace(/\.(png|jpg|jpeg)$/i, '.webp')}
                          type="image/webp"
                        />
                        <img
                          src={project.hoverImage}
                          alt={`${project.title} preview`}
                          width="800"
                          height="450"
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-[var(--ease-ui)] group-hover:opacity-100 group-hover:scale-105"
                        />
                      </picture>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  </div>
                </div>

                <div className="flex flex-col">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none -mb-2 bg-gradient-to-b from-zinc-900/25 to-zinc-400/10 bg-clip-text text-4xl font-black leading-none tracking-tighter text-transparent dark:from-white/30 dark:to-zinc-600/10"
                  >
                    {editorialIndex}
                  </span>

                  <h3 className="relative z-10 mb-2 text-xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-2xl">
                    {project.title}
                  </h3>

                  <p className="relative z-10 mb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 sm:text-base">
                    {project.description}
                  </p>

                  <div className="relative z-10 mb-5 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-zinc-200 bg-white/50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <ProjectActions project={project} onOpenVideo={setActiveVideo} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Explore More Card */}
        <div ref={exploreRef} className="mt-12 flex justify-center">
          <Magnetic strength={0.3} innerStrength={0} className="mx-auto w-full max-w-xl">
            <a
              href={PROFILE_DATA.contact.github}
              target="_blank"
              rel="noreferrer"
              data-cursor="GitHub"
              className="bezel-shell group flex w-full items-center justify-between transition-transform duration-500 hover:scale-[1.02]"
            >
              <div className="bezel-core flex w-full items-center justify-between p-4 sm:p-5">
                <div className="flex items-center gap-3.5 sm:gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <Github className="h-5 w-5 text-zinc-900 dark:text-white" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white sm:text-lg">
                      Explore More Projects
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
                      View my complete open-source contributions.
                    </p>
                  </div>
                </div>
                <ExternalLink
                  className="h-5 w-5 text-zinc-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-zinc-900 dark:group-hover:text-white"
                  aria-hidden="true"
                />
              </div>
            </a>
          </Magnetic>
        </div>
      </div>

      {/* In-Site Video Demo Modal */}
      <VideoModal
        isOpen={Boolean(activeVideo)}
        onClose={() => setActiveVideo(null)}
        videoSrc={activeVideo?.src || ''}
        title={activeVideo?.title || ''}
      />
    </section>
  );
}
