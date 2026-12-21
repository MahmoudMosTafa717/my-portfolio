import { useEffect, useState } from 'react';
import Snowfall from 'react-snowfall';

const SNOWFALL_STYLE = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  zIndex: 35,
  pointerEvents: 'none',
};

function getSnowflakeCount() {
  if (typeof window === 'undefined') return 60;
  return window.innerWidth < 768 ? 36 : 75;
}

/**
 * Full-viewport winter snowfall overlay powered by `react-snowfall`.
 * - Adapts snowflake tint to Light / Dark theme automatically.
 * - Pauses rendering when the browser tab is hidden.
 */
export function WinterOverlay() {
  const [isDark, setIsDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [snowflakeCount, setSnowflakeCount] = useState(getSnowflakeCount);
  const [isTabHidden, setIsTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });

    const onVisibilityChange = () => setIsTabHidden(document.hidden);
    const onResize = () => setSnowflakeCount(getSnowflakeCount());

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (isTabHidden) return null;

  return (
    <div aria-hidden="true" data-season-overlay="winter">
      <Snowfall
        color={isDark ? 'rgba(241, 245, 249, 0.86)' : 'rgba(130, 158, 190, 0.72)'}
        snowflakeCount={snowflakeCount}
        radius={[1.0, 3.2]}
        speed={[0.45, 1.85]}
        wind={[-0.45, 0.9]}
        opacity={[0.45, 0.88]}
        style={SNOWFALL_STYLE}
      />
    </div>
  );
}

export default WinterOverlay;
