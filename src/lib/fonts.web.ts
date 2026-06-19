// Web: load Manrope (DESIGN.md typography) and make react-native-web text use it
// by default. RNW puts its default font on a base text class (css-text-*) and on
// text inputs (css-textinput-*); we override those with a slightly more specific
// selector and NO !important. That beats RNW's default but still lets inline
// styles win — important because @expo/vector-icons sets each glyph's font-family
// inline (e.g. "material-community"), so icons keep their font and render.
let done = false;

const STACK =
  "'Manrope',ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";

export function setupFonts(): void {
  if (done || typeof document === 'undefined') return;
  done = true;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap';
  document.head.appendChild(link);

  const style = document.createElement('style');
  style.textContent =
    `html,body{font-family:${STACK};}` +
    `html [class*='css-text-'],html [class*='css-textinput-']{font-family:${STACK};}`;
  document.head.appendChild(style);
}
