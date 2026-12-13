import { useState, useEffect } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { Magnetic } from './ui/Magnetic';
import { Github, Linkedin, Mail } from 'lucide-react';
import { PROFILE_DATA } from '../data/portfolioData';

const NAV_LINKS = [
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Experience', href: '#experience' },
  { name: 'Certificates', href: '#certificates' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);

      // Active section detection
      const sections = ['home', 'about', 'skills', 'projects', 'experience', 'certificates', 'connect'];
      let current = '';
      for (const section of sections.reverse()) {
        const element = document.getElementById(section);
        if (element && window.scrollY >= element.offsetTop - window.innerHeight / 2) {
          current = section;
          break;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Trigger once on mount
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      <nav
        className={`fixed left-0 right-0 top-4 z-50 mx-auto w-max overflow-visible transition-all duration-500 ${
          scrolled ? 'scale-95' : 'scale-100'
        }`}
      >
        {/* Floating Glass Pill */}
        <div className="flex items-center gap-5 sm:gap-7 overflow-visible rounded-full border border-zinc-200 bg-white/95 md:bg-white/70 px-5 py-2 shadow-2xl md:backdrop-blur-md dark:bg-zinc-950/95 md:dark:bg-zinc-950/40 dark:border-white/10 transition-colors duration-500">
          
          <Magnetic strength={0.25}>
            <a
              href="#home"
              aria-label="M. Home"
              data-cursor="Top"
              className="text-lg font-bold tracking-tighter text-zinc-900 dark:text-white transition-colors duration-500"
            >
              M<span className="text-gradient">.</span>
            </a>
          </Magnetic>

          {/* Desktop Links */}
          <div className="hidden items-center gap-6 md:flex relative">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`relative text-sm font-medium transition-colors duration-300 ${
                    isActive 
                      ? 'text-zinc-900 dark:text-white font-bold' 
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {link.name}
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-1 left-0 right-0 h-0.5 origin-center rounded-full bg-zinc-900 dark:bg-white transition-all duration-300 ease-[var(--ease-ui)] ${
                      isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-3.5 overflow-visible">
            <ThemeToggle />
            
            <div className="hidden md:block">
              <Magnetic strength={0.25}>
                <a
                  href="#connect"
                  data-cursor="Say Hi"
                  className="flex items-center justify-center rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Let's Talk
                </a>
              </Magnetic>
            </div>

            {/* Hamburger Morph */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="relative z-50 flex h-8 w-8 cursor-pointer flex-col items-center justify-center gap-[5px] md:hidden"
              aria-label="Toggle Menu"
              aria-expanded={isOpen}
            >
              <span
                className={`block h-[2px] w-5 bg-zinc-900 dark:bg-white transition-all duration-300 ease-[var(--ease-ui)] ${
                  isOpen ? 'translate-y-[7px] rotate-45' : ''
                }`}
              />
              <span
                className={`block h-[2px] w-5 bg-zinc-900 dark:bg-white transition-all duration-300 ease-[var(--ease-ui)] ${
                  isOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block h-[2px] w-5 bg-zinc-900 dark:bg-white transition-all duration-300 ease-[var(--ease-ui)] ${
                  isOpen ? '-translate-y-[7px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </nav>

      {/* Massive Screen-filling Overlay for Mobile */}
      <div
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-40 flex h-[100dvh] w-full flex-col justify-center bg-zinc-100/95 px-6 md:backdrop-blur-3xl dark:bg-zinc-950/95 transition-all duration-500 ease-[var(--ease-ui)] md:hidden ${
          isOpen
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex flex-col gap-8 text-center">
          {NAV_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.href}
              tabIndex={isOpen ? undefined : -1}
              onClick={() => setIsOpen(false)}
              className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white transition-colors duration-500"
            >
              {link.name}
            </a>
          ))}

          <div className="mt-8 flex justify-center gap-6">
            <a
              href={PROFILE_DATA.contact.github}
              target="_blank"
              rel="noreferrer"
              tabIndex={isOpen ? undefined : -1}
              className="btn-icon-wrapper w-12 h-12"
              aria-label="GitHub Profile"
            >
              <Github className="h-6 w-6 text-[#181717] dark:text-white" aria-hidden="true" />
            </a>
            <a
              href={PROFILE_DATA.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              tabIndex={isOpen ? undefined : -1}
              className="btn-icon-wrapper w-12 h-12"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="h-6 w-6 text-[#0A66C2]" aria-hidden="true" />
            </a>
            <a
              href={`mailto:${PROFILE_DATA.contact.email}`}
              tabIndex={isOpen ? undefined : -1}
              className="btn-icon-wrapper w-12 h-12"
              aria-label="Send Email"
            >
              <Mail className="h-6 w-6 text-[#EA4335]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
