import { Platform } from 'react-native';

/**
 * Makes sure the page itself is Persian and right-to-left, even in the dev
 * server. The production build also gets these from scripts/postbuild.js.
 */
export function setupWeb(): void {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  const html = document.documentElement;
  html.lang = 'fa';
  html.dir = 'rtl';
  document.title = 'برنامه هفتگی';

  const style = document.createElement('style');
  style.textContent = `
    html, body { height: 100%; margin: 0; background: #F4F6FB; overscroll-behavior: none; }
    body { -webkit-text-size-adjust: 100%; -webkit-font-smoothing: antialiased; overflow: hidden; }
    * { -webkit-tap-highlight-color: transparent; }
    input, textarea { font-family: inherit; }
  `;
  document.head.appendChild(style);
}
