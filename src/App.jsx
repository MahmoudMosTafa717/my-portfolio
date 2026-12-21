import React, { useState, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { WaveDivider } from './components/WaveDivider';
import { CustomCursor } from './components/CustomCursor';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { IntroCurtain, shouldSkipIntro } from './components/IntroCurtain';
import { DeferredSection } from './components/ui/DeferredSection';
import { SeasonProvider } from './seasons';

// Lazy load components that are below the fold
const About = React.lazy(() => import('./components/About').then(module => ({ default: module.About })));
const Skills = React.lazy(() => import('./components/Skills').then(module => ({ default: module.Skills })));
const Projects = React.lazy(() => import('./components/Projects').then(module => ({ default: module.Projects })));
const Experience = React.lazy(() => import('./components/Experience').then(module => ({ default: module.Experience })));
// Hidden for now; uncomment alongside Certificates section in App.jsx & Navbar.jsx to restore
// const Certificates = React.lazy(() => import('./components/Certificates').then(module => ({ default: module.Certificates })));
const Contact = React.lazy(() => import('./components/Contact').then(module => ({ default: module.Contact })));
const Footer = React.lazy(() => import('./components/Footer').then(module => ({ default: module.Footer })));

function App() {
  const [introComplete, setIntroComplete] = useState(shouldSkipIntro);
  const handleIntroComplete = useCallback(() => setIntroComplete(true), []);

  return (
    <SeasonProvider>
      <SmoothScrollProvider>
      <IntroCurtain onComplete={handleIntroComplete} />
      <div className="relative min-h-screen w-full overflow-x-clip">
        <CustomCursor />
        <Navbar />
        <main id="main-content">
          <Hero introReady={introComplete} />
          <WaveDivider />
          <DeferredSection
            minHeight="560px"
            rootMargin="40px 0px"
            fallback={<div className="h-[50vh] flex items-center justify-center text-zinc-500">Loading...</div>}
          >
            <section className="relative w-full overflow-hidden py-12 md:py-16 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-500">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-8 z-0 bg-dot-matrix opacity-55 dark:opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_88%)]"
              />
              <div className="container relative z-10 mx-auto max-w-6xl px-4 md:px-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
                  <div className="lg:col-span-5">
                    <About />
                  </div>
                  <div className="lg:col-span-7">
                    <Skills />
                  </div>
                </div>
              </div>
            </section>
          </DeferredSection>
          <DeferredSection minHeight="640px" rootMargin="300px 0px">
            <Projects />
          </DeferredSection>
          <DeferredSection minHeight="520px" rootMargin="300px 0px">
            <Experience />
          </DeferredSection>
          {/* Licenses & Certifications section hidden for now */}
          {/* <DeferredSection minHeight="480px" rootMargin="300px 0px">
            <Certificates />
          </DeferredSection> */}
          <DeferredSection minHeight="420px" rootMargin="300px 0px">
            <Contact />
          </DeferredSection>
        </main>
        <DeferredSection minHeight="220px" rootMargin="300px 0px">
          <Footer />
        </DeferredSection>
      </div>
    </SmoothScrollProvider>
    </SeasonProvider>
  );
}

export default App;
