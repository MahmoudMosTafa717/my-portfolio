import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, CheckCircle2, ExternalLink, Eye, X, Download, Calendar } from 'lucide-react';
import { CERTIFICATES_DATA } from '../data/portfolioData';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { SplitText } from '../lib/gsapSplitText';
import { Magnetic } from './ui/Magnetic';

function CertificateModal({ certificate, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!certificate) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/75 backdrop-blur-md"
          aria-hidden="true"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="relative z-10 flex flex-col w-full max-w-4xl max-h-[92vh] rounded-[2rem] bg-zinc-100 p-3 sm:p-4 ring-1 ring-zinc-200 shadow-2xl dark:bg-zinc-950 dark:ring-white/10"
          role="dialog"
          aria-modal="true"
          aria-label={certificate.title}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-zinc-900 rounded-[calc(2rem-0.5rem)] mb-3 shadow-sm border border-zinc-200/60 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900/10 text-zinc-900 dark:bg-white/10 dark:text-white">
                <Award className="h-5 w-5" />
              </div>
              <div className="truncate">
                <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white truncate">
                  {certificate.title}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {certificate.issuer} • {certificate.level}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {certificate.verificationUrl && (
                <a
                  href={certificate.verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Verify"
                  className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  title="Verify on Issuer Website"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Verify</span>
                </a>
              )}
              <a
                href={certificate.fallbackImage || certificate.image}
                download
                target="_blank"
                rel="noreferrer"
                data-cursor="Download"
                className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                title="Download High-Res Image"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Image</span>
              </a>
              <button
                onClick={onClose}
                aria-label="Close Certificate Preview"
                data-cursor="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Image Container */}
          <div className="relative flex-1 overflow-auto rounded-[calc(2rem-0.5rem)] bg-zinc-900/5 dark:bg-black/50 p-2 sm:p-4 flex items-center justify-center">
            <picture>
              <source srcSet={certificate.image} type="image/webp" />
              <img
                src={certificate.fallbackImage || certificate.image}
                alt={certificate.title}
                className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-md"
              />
            </picture>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export function Certificates() {
  const [selectedCert, setSelectedCert] = useState(null);
  const sectionRef = useRef(null);
  const badgeRef = useRef(null);
  const headingRef = useRef(null);
  const subtitleRef = useRef(null);
  const beamRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      if (badgeRef.current) {
        gsap.from(badgeRef.current, {
          y: 16,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: badgeRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }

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

      const cards = gsap.utils.toArray('[data-cert-card]', sectionRef.current);
      if (cards.length) {
        gsap.from(cards, {
          y: 36,
          opacity: 0,
          duration: 0.75,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cards[0],
            start: 'top 85%',
            once: true,
          },
        });
      }

      if (beamRef.current) {
        gsap.fromTo(
          beamRef.current,
          { xPercent: -30, yPercent: -8 },
          {
            xPercent: 30,
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  return (
    <section id="certificates" ref={sectionRef} className="relative w-full overflow-hidden py-14 md:py-20 bg-white dark:bg-zinc-950 transition-colors duration-500">
      {/* Subtle Monochrome Diagonal Mesh & Animated Light-Beam Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-45 dark:opacity-30 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_45%,transparent_100%)]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(135deg, rgba(113, 113, 122, 0.11) 0px, rgba(113, 113, 122, 0.11) 1px, transparent 1px, transparent 32px)',
          }}
        />
        <div
          ref={beamRef}
          className="absolute -inset-y-16 left-1/4 w-[460px] -rotate-12 bg-[radial-gradient(ellipse_at_center,rgba(161,161,170,0.22)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]"
        />
      </div>

      <div className="container relative z-10 mx-auto px-4 md:px-6">

        {/* Section Header */}
        <div className="mb-10 flex flex-col items-center text-center">
          <div>
            <div
              ref={badgeRef}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-3 rounded-full bg-zinc-900/5 text-zinc-700 text-[11px] font-bold tracking-wide uppercase dark:bg-white/10 dark:text-zinc-300"
            >
              <Award className="h-3 w-3" />
              Credentials & Proficiency
            </div>
            <h2
              ref={headingRef}
              className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tighter text-zinc-900 dark:text-white transition-colors duration-500"
            >
              Licenses & <span className="text-gradient">Certifications</span>.
            </h2>
            <p ref={subtitleRef} className="mt-2.5 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
              Standardized language masteries and verified qualifications validating global communication readiness.
            </p>
          </div>
        </div>

        {/* Certificates Grid */}
        <div className="mx-auto max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {CERTIFICATES_DATA.map((cert) => (
            <div
              key={cert.id}
              data-cert-card
              className="flex flex-col"
            >
              <div className="h-full transition-transform duration-300 ease-[var(--ease-ui)] hover:-translate-y-1">
                <div className="bezel-shell h-full flex flex-col group overflow-hidden">
                  <div className="bezel-core h-full flex flex-col p-4 sm:p-5 justify-between transition-colors duration-500">

                    {/* Top: Image Thumbnail with Hover Overlay */}
                    <div>
                      <div
                        onClick={() => setSelectedCert(cert)}
                        data-cursor="Inspect"
                        className="relative aspect-[16/10] max-h-40 w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800 mb-3.5 cursor-pointer group/img shadow-inner"
                      >
                        <picture>
                          <source srcSet={cert.image} type="image/webp" />
                          <img
                            src={cert.fallbackImage || cert.image}
                            alt={cert.title}
                            width="600"
                            height="450"
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-ui)] group-hover/img:scale-105"
                          />
                        </picture>
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 text-white">
                          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-semibold shadow-lg">
                            <Eye className="h-3.5 w-3.5" />
                            Click to Enlarge
                          </span>
                        </div>
                      </div>

                      {/* Header Badge & Level */}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm">
                          <CheckCircle2 className="h-3 w-3" />
                          {cert.level}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                          <Calendar className="h-3 w-3" />
                          {cert.date}
                        </div>
                      </div>

                      {/* Title & Issuer */}
                      <h3 className="text-base font-bold text-zinc-900 dark:text-white transition-colors duration-500 mb-0.5">
                        {cert.title}
                      </h3>
                      <h4 className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-3">
                        {cert.issuer}
                      </h4>

                      {/* Skills Tags */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {cert.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                      <Magnetic strength={0.3}>
                        <button
                          type="button"
                          onClick={() => setSelectedCert(cert)}
                          data-cursor="Inspect"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview Certificate
                        </button>
                      </Magnetic>

                      {cert.verificationUrl ? (
                        <Magnetic strength={0.3}>
                          <a
                            href={cert.verificationUrl}
                            target="_blank"
                            rel="noreferrer"
                            data-cursor="Verify"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white hover:underline"
                          >
                            Verify Credential
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Magnetic>
                      ) : (
                        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                          Verified C2 Score
                        </span>
                      )}
                    </div>

                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {selectedCert && (
        <CertificateModal
          certificate={selectedCert}
          onClose={() => setSelectedCert(null)}
        />
      )}
    </section>
  );
}
