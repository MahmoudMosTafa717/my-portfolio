import { Heart } from 'lucide-react';
import { FaGithub, FaLinkedin, FaPhone } from 'react-icons/fa6';
import { SiGmail } from 'react-icons/si';
import { PROFILE_DATA } from '../data/portfolioData';
import { Magnetic } from './ui/Magnetic';
import { SeasonalFooterLayer, useSeason } from '../seasons';

function SocialLink({
  href,
  icon: Icon,
  label,
  iconColorClass,
  hoverRingClass = 'hover:border-zinc-400 hover:bg-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-900',
  external = true,
}) {
  return (
    <Magnetic strength={0.3}>
      <div className="group relative flex items-center justify-center">
        <a
          href={href}
          target={external ? "_blank" : "_self"}
          rel={external ? "noreferrer" : ""}
          data-cursor={label}
          className={`flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white transition-all duration-300 hover:-translate-y-0.5 dark:border-zinc-800 dark:bg-zinc-950 shadow-sm hover:shadow-md ${hoverRingClass}`}
          aria-label={label}
        >
          <Icon
            className={`h-4 w-4 transition-transform duration-300 group-hover:scale-110 ${iconColorClass}`}
            aria-label={label}
            title={label}
          />
        </a>
        {/* Tooltip */}
        <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-white dark:text-zinc-900 shadow-md">
          {label}
          {/* Tooltip arrow */}
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-900 dark:border-t-white" />
        </span>
      </div>
    </Magnetic>
  );
}

export function Footer() {
  const { effects } = useSeason();
  const seasonPadding = effects?.footerPaddingClass || 'py-6';

  return (
    <footer className={`relative w-full overflow-x-clip border-t border-zinc-200 bg-zinc-50 dark:border-white/10 dark:bg-zinc-950 transition-colors duration-500 ${seasonPadding}`}>
      <SeasonalFooterLayer />
      <div className="container relative z-10 mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          
          {/* Left: Logo */}
          <div className="flex items-center gap-2">
            <Magnetic strength={0.25}>
              <a href="#home" data-cursor="Top" className="text-xl font-bold tracking-tighter text-zinc-900 dark:text-white transition-colors duration-500">
                M<span className="text-gradient">.</span>
              </a>
            </Magnetic>
          </div>

          {/* Middle: Copyright & Crafted With */}
          <div className="flex flex-col items-center text-center text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 transition-colors duration-500 md:gap-0.5">
            <p>© {new Date().getFullYear()} {PROFILE_DATA.name}. All rights reserved.</p>
            <p className="flex items-center gap-1 justify-center mt-1 md:mt-0">
              Crafted with <Heart className="h-3.5 w-3.5 text-zinc-900 dark:text-white animate-pulse" aria-hidden="true" /> and React
            </p>
          </div>

          {/* Right: Social Icons */}
          <div className="flex gap-3">
            <SocialLink 
              href={PROFILE_DATA.contact.github} 
              icon={FaGithub} 
              label="GitHub"
              iconColorClass="text-[#181717] dark:text-white"
              hoverRingClass="hover:border-zinc-900/40 hover:bg-zinc-100 dark:hover:border-white/40 dark:hover:bg-zinc-900"
            />
            <SocialLink 
              href={PROFILE_DATA.contact.linkedin} 
              icon={FaLinkedin} 
              label="LinkedIn"
              iconColorClass="text-[#0A66C2]"
              hoverRingClass="hover:border-[#0A66C2]/50 hover:bg-[#0A66C2]/10 dark:hover:border-[#0A66C2]/60 dark:hover:bg-[#0A66C2]/15"
            />
            <SocialLink 
              href={`mailto:${PROFILE_DATA.contact.email}`} 
              icon={SiGmail} 
              label="Email"
              iconColorClass="text-[#EA4335]"
              hoverRingClass="hover:border-[#EA4335]/50 hover:bg-[#EA4335]/10 dark:hover:border-[#EA4335]/60 dark:hover:bg-[#EA4335]/15"
              external={false}
            />
            <SocialLink 
              href="tel:+201061598031" 
              icon={FaPhone} 
              label="Call Me"
              iconColorClass="text-[#34A853]"
              hoverRingClass="hover:border-[#34A853]/50 hover:bg-[#34A853]/10 dark:hover:border-[#34A853]/60 dark:hover:bg-[#34A853]/15"
              external={false}
            />
          </div>

        </div>
      </div>
    </footer>
  );
}
