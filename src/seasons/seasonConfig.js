/**
 * Seasonal Effects Configuration
 * ---------------------------------------------------------------------------
 * Change `ACTIVE_SEASON` below to toggle or switch seasonal atmosphere across
 * the entire website from this single file:
 *
 *   - 'winter' : Falling snow overlay + accumulated snowdrifts on the footer
 *   - 'spring' : Register overlay/footer components in `./seasonRegistry.js`
 *   - 'summer' : Register overlay/footer components in `./seasonRegistry.js`
 *   - 'autumn' : Register overlay/footer components in `./seasonRegistry.js`
 *   - 'auto'   : Automatically picks winter / spring / summer / autumn by month
 *   - 'none'   : Disables all seasonal effects (0 KB seasonal JS loaded)
 */
export const ACTIVE_SEASON = 'winter';

export const VALID_SEASONS = ['winter', 'spring', 'summer', 'autumn', 'none'];

export function getSeasonFromDate(date = new Date()) {
  const month = date.getMonth() + 1; // 1–12
  if (month === 12 || month <= 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
}

export function resolveSeason(season = ACTIVE_SEASON) {
  if (season === 'auto') {
    return getSeasonFromDate();
  }
  return VALID_SEASONS.includes(season) ? season : 'none';
}
