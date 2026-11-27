const v = n => `var(--${n})`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { bg: v('bg'), surface: v('surface'), ink: v('ink'), mute: v('mute'), line: v('line'), brand: v('brand'), soft: v('soft'), onbrand: v('onbrand'), danger: v('danger') },
    fontFamily: { display: ['"Readex Pro"', 'sans-serif'], body: ['"IBM Plex Sans Arabic"', 'sans-serif'], rx: ['"Noto Naskh Arabic"', 'serif'] }
  } }
}
