/**
 * Pre-paint scripts, inlined in <head> by the root layout. They live in a
 * plain module on purpose: a server component that imports a string from a
 * "use client" module receives a client reference, not the string — the
 * inline script would then be broken markup.
 */

export const THEME_KEY = "theme";
export const MODE_KEY = "experience-mode";

/** Apply a saved theme (else the OS setting) before first render — no flash. */
export const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('${THEME_KEY}');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

/** Apply the stored Explore/Focus mode to <html> so CSS matches from the first frame. */
export const modeInitScript = `
(function () {
  try {
    document.documentElement.setAttribute('data-mode', localStorage.getItem('${MODE_KEY}') === 'focus' ? 'focus' : 'explore');
  } catch (e) {}
})();
`;

/**
 * A chapter link (/story?chapter=…) opens straight into that chapter's canvas: hold a
 * night veil over the page until the canvas has arrived, so the hero never
 * flashes first. The veil fails open on its own after a few seconds (river.css).
 */
export const deepLinkInitScript = `
(function () {
  try {
    if (location.pathname === '/story' && /[?&]chapter=[^&]+/.test(location.search)) document.documentElement.setAttribute('data-deeplink', 'chapter');
  } catch (e) {}
})();
`;

/** The opening's arrival plays once per session; after that the page is simply there (hero.css). */
export const introInitScript = `
(function () {
  try {
    if (sessionStorage.getItem('opening-seen')) document.documentElement.setAttribute('data-intro', 'seen');
  } catch (e) {}
})();
`;
