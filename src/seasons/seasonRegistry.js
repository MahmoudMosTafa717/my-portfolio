import React from 'react';

/**
 * Lazy-loaded seasonal effect registry.
 * Add your future Spring / Summer / Autumn overlays and footer accents here
 * without modifying App.jsx or Footer.jsx.
 */
export const SEASON_REGISTRY = {
  winter: {
    Overlay: React.lazy(() => import('./winter/WinterOverlay')),
    FooterLayer: React.lazy(() => import('./winter/WinterFooterSnow')),
    footerPaddingClass: 'pt-9 pb-12 sm:pt-9 sm:pb-12',
  },
  spring: {
    Overlay: null,
    FooterLayer: null,
    footerPaddingClass: '',
  },
  summer: {
    Overlay: null,
    FooterLayer: null,
    footerPaddingClass: '',
  },
  autumn: {
    Overlay: null,
    FooterLayer: null,
    footerPaddingClass: '',
  },
  none: {
    Overlay: null,
    FooterLayer: null,
    footerPaddingClass: '',
  },
};
