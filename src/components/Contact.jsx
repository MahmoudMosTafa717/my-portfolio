import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle, Loader2, MapPin } from 'lucide-react';
import { SiGmail } from 'react-icons/si';
import { FaPhone } from 'react-icons/fa6';
import { PROFILE_DATA } from '../data/portfolioData';
import { gsap, useGSAP, prefersReducedMotion } from '../lib/gsap';
import { SplitText } from '../lib/gsapSplitText';
import { Magnetic } from './ui/Magnetic';
import { SparklesCanvas } from './ui/SparklesCanvas';

export function Contact() {
  const sectionRef = useRef(null);
  const headingRef = useRef(null);
  const formRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState(null);
  const reducedMotion = prefersReducedMotion();

  useGSAP(
    () => {
      if (prefersReducedMotion() || !headingRef.current) return;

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
    },
    { scope: sectionRef }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;

    if (!ACCESS_KEY) {
      console.error('Web3Forms Access Key is missing. Please add VITE_WEB3FORMS_ACCESS_KEY to your .env file.');
      setError('Form service is not configured. Please contact me directly via email.');
      setIsSubmitting(false);
      return;
    }

    try {
      const formData = new FormData(e.target);
      formData.append("access_key", ACCESS_KEY);

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setIsSuccess(true);
        formRef.current.reset();
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        console.error('Web3Forms Error:', data);
        setError(data.message || 'Failed to send message. Please try again later.');
      }
    } catch (err) {
      console.error('Fetch Error:', err);
      setError('An error occurred. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="connect" ref={sectionRef} className="relative w-full overflow-hidden py-14 md:py-20">
      {/* Subtle Monochrome Concentric Rings & Architectural Dot Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-40 dark:opacity-25 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_35%,transparent_100%)]"
          style={{
            backgroundImage: 'radial-gradient(rgba(113, 113, 122, 0.35) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        <motion.div
          animate={reducedMotion ? undefined : { scale: [1, 1.045, 1], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute h-[420px] w-[420px] sm:h-[520px] sm:w-[520px] rounded-full border border-zinc-300/60 dark:border-white/[0.07] will-change-transform"
        />
        <motion.div
          animate={reducedMotion ? undefined : { scale: [1, 1.06, 1], opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 10, delay: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute h-[600px] w-[600px] sm:h-[740px] sm:w-[740px] rounded-full border border-zinc-200/70 dark:border-white/[0.05] will-change-transform"
        />
        <motion.div
          animate={reducedMotion ? undefined : { scale: [1, 1.04, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 12, delay: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute h-[820px] w-[820px] sm:h-[960px] sm:w-[960px] rounded-full border border-zinc-200/50 dark:border-white/[0.035] will-change-transform"
        />
      </div>

      <SparklesCanvas count={28} />

      <div className="container relative z-10 mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          className="bezel-shell mx-auto max-w-2xl bg-gradient-to-br from-zinc-900 to-zinc-950 dark:from-zinc-950 dark:to-black"
        >
          <div className="bezel-core p-6 md:p-8">
            
            <div className="mb-8 text-center">
              <h2
                ref={headingRef}
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tighter text-zinc-900 dark:text-white transition-colors duration-500"
              >
                Let's <span className="text-gradient">Connect</span>.
              </h2>
              <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 transition-colors duration-500">
                Have a project in mind or looking for a full-stack engineer? I'd love to hear from you.
              </p>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="name" className="text-xs font-medium text-zinc-600 dark:text-zinc-300 transition-colors duration-500">Name</label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition-all hover:border-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/15 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-zinc-500 dark:hover:border-white/20 dark:focus:border-white dark:focus:bg-white/10 dark:focus:ring-white/15"
                    placeholder="John Doe"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-medium text-zinc-600 dark:text-zinc-300 transition-colors duration-500">Email</label>
                  <input
                    type="email"
                    name="email"
                    id="email"
                    required
                    className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition-all hover:border-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/15 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-zinc-500 dark:hover:border-white/20 dark:focus:border-white dark:focus:bg-white/10 dark:focus:ring-white/15"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="message" className="text-xs font-medium text-zinc-600 dark:text-zinc-300 transition-colors duration-500">Message</label>
                <textarea
                  name="message"
                  id="message"
                  required
                  rows={4}
                  className="w-full resize-none rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition-all hover:border-zinc-400 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/15 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder-zinc-500 dark:hover:border-white/20 dark:focus:border-white dark:focus:bg-white/10 dark:focus:ring-white/15"
                  placeholder="Tell me about your project..."
                />
              </div>

              {error && (
                <p className="text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100 text-center">{error}</p>
              )}

              <Magnetic strength={0.2} innerStrength={0} className="mt-2 w-full">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  data-cursor="Send"
                  className="group relative flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-900 dark:bg-white px-6 py-3 text-sm font-bold text-white dark:text-black transition-transform duration-300 ease-[var(--ease-ui)] hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : isSuccess ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-zinc-900 dark:text-white" />
                      <span>Message Sent!</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </>
                  )}
                </button>
              </Magnetic>
            </form>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row sm:gap-6 transition-colors duration-500">
              <a
                href={`mailto:${PROFILE_DATA.contact.email}`}
                className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-950 dark:hover:text-white"
              >
                <SiGmail className="h-3.5 w-3.5 shrink-0 text-[#EA4335]" aria-hidden="true" />
                <span>{PROFILE_DATA.contact.email}</span>
              </a>
              <span className="hidden h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600 sm:block" />
              <span className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                <span>{PROFILE_DATA.contact.location}</span>
              </span>
              <span className="hidden h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-600 sm:block" />
              <a
                href="tel:+201061598031"
                className="inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 transition-colors hover:text-zinc-950 dark:hover:text-white"
              >
                <FaPhone className="h-3.5 w-3.5 shrink-0 text-[#34A853]" aria-hidden="true" />
                <span>{PROFILE_DATA.contact.phone}</span>
              </a>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
