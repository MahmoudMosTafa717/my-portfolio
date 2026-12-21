import { Suspense } from 'react';
import { useSeason } from './SeasonProvider';

/**
 * Renders the active season's decorative footer layer (e.g., accumulated winter snowdrifts)
 * without coupling seasonal markup directly into Footer.jsx.
 */
export function SeasonalFooterLayer() {
  const { effects } = useSeason();
  const ActiveFooterLayer = effects?.FooterLayer;

  if (!ActiveFooterLayer) return null;

  return (
    <Suspense fallback={null}>
      <ActiveFooterLayer />
    </Suspense>
  );
}

export default SeasonalFooterLayer;
