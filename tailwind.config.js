/** @type {import('tailwindcss').Config} */
// Design tokens live as CSS vars in src/style.css. Tailwind maps to the same vars for new work.
// Preflight is off so the ported classes keep their exact look.
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: { pri: 'var(--pri)', ok: 'var(--ok)', warn: 'var(--warn)', err: 'var(--err)', bg: 'var(--bg)', el: 'var(--el)', el2: 'var(--el2)', ink: 'var(--ink)', mut: 'var(--mut)', dim: 'var(--dim)', bd: 'var(--bd)' },
      borderRadius: { chart: 'var(--r-chart)', control: 'var(--r-control)', container: 'var(--r-container)', overlay: 'var(--r-overlay)' },
      fontFamily: { sans: ['"Libre Franklin"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
