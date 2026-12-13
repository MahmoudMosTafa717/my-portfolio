import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Code2 } from 'lucide-react';
import { SKILLS_DATA } from '../data/portfolioData';
import {
  gsap,
  useGSAP,
  prefersReducedMotion,
} from '../lib/gsap';
import { SplitText } from '../lib/gsapSplitText';

import {
  SiTypescript, SiTailwindcss, SiNextdotjs, SiMongodb, SiExpress,
  SiRedux, SiReactivex, SiAngular, SiVuedotjs, SiPostman, SiBootstrap,
  SiReactquery, SiJsonwebtokens, SiMongoose, SiDocker, SiSlack,
  SiJira, SiTrello, SiVite, SiVercel, SiCloudflare
} from 'react-icons/si';

import {
  FaHtml5, FaCss3Alt, FaJs, FaReact, FaNodeJs, FaGithub, FaGitAlt,
  FaDatabase, FaRobot, FaBrain, FaSliders, FaLayerGroup, FaStore,
  FaCodeBranch, FaArrowsRotate, FaSitemap, FaCubes, FaPenNib
} from 'react-icons/fa6';

import { VscVscode } from 'react-icons/vsc';

const ICON_BASE =
  'h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-110';

const iconMap = {
  // Frontend
  html5: <FaHtml5 className={`${ICON_BASE} text-[#E34F26]`} />,
  css3: <FaCss3Alt className={`${ICON_BASE} text-[#1572B6]`} />,
  javascript: <FaJs className={`${ICON_BASE} text-[#F7DF1E]`} />,
  typescript: <SiTypescript className={`${ICON_BASE} text-[#3178C6]`} />,
  react: <FaReact className={`${ICON_BASE} text-[#61DAFB]`} />,
  nextjs: <SiNextdotjs className={`${ICON_BASE} text-zinc-900 dark:text-white`} />,
  angular: <SiAngular className={`${ICON_BASE} text-[#DD0031]`} />,
  vuejs: <SiVuedotjs className={`${ICON_BASE} text-[#4FC08D]`} />,
  tailwindcss: <SiTailwindcss className={`${ICON_BASE} text-[#06B6D4]`} />,
  bootstrap: <SiBootstrap className={`${ICON_BASE} text-[#7952B3]`} />,
  uiux: <FaPenNib className={`${ICON_BASE} text-[#EC4899]`} />,

  // State Management
  redux: <SiRedux className={`${ICON_BASE} text-[#764ABC]`} />,
  zustand: <FaStore className={`${ICON_BASE} text-[#D97706]`} />,
  reactquery: <SiReactquery className={`${ICON_BASE} text-[#FF4154]`} />,
  reactivex: <SiReactivex className={`${ICON_BASE} text-[#B7178C]`} />,

  // Backend & Databases
  nodedotjs: <FaNodeJs className={`${ICON_BASE} text-[#339933]`} />,
  express: <SiExpress className={`${ICON_BASE} text-zinc-900 dark:text-white`} />,
  api: <SiPostman className={`${ICON_BASE} text-[#FF6C37]`} />,
  jwt: <SiJsonwebtokens className={`${ICON_BASE} text-[#D63AFF]`} />,
  mongodb: <SiMongodb className={`${ICON_BASE} text-[#47A248]`} />,
  mongoose: <SiMongoose className={`${ICON_BASE} text-[#880000]`} />,
  sql: <FaDatabase className={`${ICON_BASE} text-[#336791]`} />,

  // AI
  llm: <FaBrain className={`${ICON_BASE} text-[#8B5CF6]`} />,
  finetuning: <FaSliders className={`${ICON_BASE} text-[#F97316]`} />,
  prompt: <FaRobot className={`${ICON_BASE} text-[#14B8A6]`} />,
  rag: <FaLayerGroup className={`${ICON_BASE} text-[#6366F1]`} />,
  vectordb: <FaDatabase className={`${ICON_BASE} text-[#EC4899]`} />,

  // Tools
  git: <FaGitAlt className={`${ICON_BASE} text-[#F05032]`} />,
  github: <FaGithub className={`${ICON_BASE} text-zinc-900 dark:text-white`} />,
  postman: <SiPostman className={`${ICON_BASE} text-[#FF6C37]`} />,
  docker: <SiDocker className={`${ICON_BASE} text-[#2496ED]`} />,
  slack: <SiSlack className={`${ICON_BASE} text-[#4A154B]`} />,
  jira: <SiJira className={`${ICON_BASE} text-[#0052CC]`} />,
  trello: <SiTrello className={`${ICON_BASE} text-[#0079BF]`} />,
  vscode: <VscVscode className={`${ICON_BASE} text-[#007ACC]`} />,
  vite: <SiVite className={`${ICON_BASE} text-[#646CFF]`} />,
  vercel: <SiVercel className={`${ICON_BASE} text-zinc-900 dark:text-white`} />,
  cloudflare: <SiCloudflare className={`${ICON_BASE} text-[#F38020]`} />,

  // Software Engineering
  oop: <FaCubes className={`${ICON_BASE} text-[#3B82F6]`} />,
  dsa: <FaCodeBranch className={`${ICON_BASE} text-[#10B981]`} />,
  agile: <FaArrowsRotate className={`${ICON_BASE} text-[#06B6D4]`} />,
  architecture: <FaSitemap className={`${ICON_BASE} text-[#6366F1]`} />,
};

const SHORT_TAB_LABELS = {
  Frontend: 'Frontend',
  'State Management & Data Fetching': 'State',
  'Backend & Databases': 'Backend',
  'Tools & Platforms': 'Tools',
  'Agentic AI & LLMs': 'AI & LLMs',
  'Software Engineering': 'Engineering',
};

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

export function Skills() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const sectionRef = useRef(null);
  const shellRef = useRef(null);
  const titleRef = useRef(null);

  const reduced = prefersReducedMotion();
  const totalCategories = SKILLS_DATA.length;
  const activeCategory = SKILLS_DATA[activeIndex];

  const handleSelectIndex = (nextIndex) => {
    if (nextIndex === activeIndex) return;
    setDirection(nextIndex > activeIndex ? 1 : -1);
    setActiveIndex(nextIndex);
  };

  const handlePrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + totalCategories) % totalCategories);
  };

  const handleNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % totalCategories);
  };

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const split = SplitText.create(titleRef.current, {
        type: 'lines,words',
        mask: 'lines',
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

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.8,
        stagger: 0.05,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: titleRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      return () => {
        split?.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <div id="skills" ref={sectionRef} className="h-full scroll-mt-24">
      <div ref={shellRef} className="bezel-shell h-full">
        <div
          onMouseEnter={cacheSpotlightBounds}
          onMouseMove={handleSpotlightMove}
          onMouseLeave={clearSpotlightBounds}
          className="bezel-core spotlight-card h-full p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors duration-500"
        >
          {/* Top Section: Header + Tabs */}
          <div className="relative z-10 space-y-4">
            {/* Header Row */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  02 / TECHNICAL ARSENAL
                </span>
                <h2
                  ref={titleRef}
                  className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white"
                >
                  Technical Arsenal.
                </h2>
              </div>

              {/* Counter + Prev/Next Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-xs text-zinc-400 tabular-nums mr-1">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(totalCategories).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous skill category"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-900 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next skill category"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-900 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Interactive Segmented Category Tabs */}
            <div
              role="tablist"
              aria-label="Skill categories"
              className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800"
            >
              {SKILLS_DATA.map((category, index) => {
                const isActive = index === activeIndex;
                const shortLabel = SHORT_TAB_LABELS[category.category] || category.category;
                const itemCount = category.items.length;

                return (
                  <button
                    key={category.category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectIndex(index)}
                    className={`relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white dark:text-zinc-950'
                        : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skillsActiveTab"
                        className="absolute inset-0 rounded-lg bg-zinc-900 dark:bg-white shadow-sm"
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32 }
                        }
                      />
                    )}
                    <span className="relative z-10">{shortLabel}</span>
                    <span
                      className={`relative z-10 font-mono text-[10px] ${
                        isActive
                          ? 'text-zinc-300 dark:text-zinc-600'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {itemCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Active Skill Grid */}
          <div className="relative z-10 flex-1 flex flex-col justify-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeCategory.category}
                role="tabpanel"
                aria-label={activeCategory.category}
                initial={reduced ? false : { opacity: 0, x: direction * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduced ? undefined : { opacity: 0, x: direction * -18 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.22, ease: [0.23, 1, 0.32, 1] }
                }
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                    {activeCategory.category}
                  </h3>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {activeCategory.items.length} skills
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-2.5">
                  {activeCategory.items.map((item) => {
                    const iconEl = iconMap[item.icon] || (
                      <Code2 strokeWidth={1.5} className={`${ICON_BASE} text-zinc-800 dark:text-zinc-200`} />
                    );
                    return (
                      <div
                        key={item.name}
                        className="group px-3 py-2 rounded-xl border border-zinc-200/80 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-950/60 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all text-xs font-semibold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-2"
                      >
                        {React.cloneElement(iconEl, { 'aria-hidden': 'true' })}
                        <span className="whitespace-nowrap">{item.name}</span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Interactive Step Indicators */}
          <div className="relative z-10 flex items-center justify-between gap-4 pt-2 border-t border-zinc-200/70 dark:border-zinc-800/70">
            <div className="flex items-center gap-1.5" role="group" aria-label="Category step indicators">
              {SKILLS_DATA.map((category, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={category.category}
                    type="button"
                    onClick={() => handleSelectIndex(index)}
                    aria-label={`Show ${category.category}`}
                    aria-current={isActive ? 'step' : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-5 bg-zinc-900 dark:bg-white'
                        : 'w-1.5 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-500 dark:hover:bg-zinc-500'
                    }`}
                  />
                );
              })}
            </div>

            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              {activeCategory.category}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
