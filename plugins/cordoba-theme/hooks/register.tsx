import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Warm cream stone with the red of the Mezquita's arches as the accent by day, a deep wine-black night with gold by
// night. Both modes are given and none is forced.
const { theme, problems } = makeColors({
  label: 'Cordoba',
  roles: { danger: '#b3392f', success: '#2f7d4f', warning: '#a86f14', pro: '#6d4f94', accent: '#a8302a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#efe6d8',
        'surface-1': '#f5eee2',
        'surface-2': '#faf6ee',
        'text-primary': '#2b1f19',
        'text-secondary': '#53423a',
        'text-muted': '#695850',
      },
    },
  },
  dark: {
    roles: { accent: '#e3b45a', danger: '#d9695e', success: '#5fb07a', warning: '#d9a441', pro: '#a58bd0' },
    gray: {
      anchors: {
        'surface-0': '#140f12',
        'surface-1': '#1c1519',
        'surface-2': '#251c21',
        'surface-3': '#2b2127',
        'text-primary': '#f2e8d9',
        'text-secondary': '#d0c4b2',
        'text-muted': '#a99e8e',
      },
    },
  },
})

// The scene is drawn on a tall 400 x 800 picture. A wide window shows only its middle band (about y 290 to 510), so
// the ground line is at y 505 and everything stands in that band. The walls and the bell tower of the Mezquita
// stand at the left edge, the arcade of its courtyard and the orange trees at the right.
const G = 505

// A horseshoe arch, wider than a half circle: its opening, drawn dark, and the ring of alternating red and cream
// voussoirs around it. `base` is where it stands, `cx` its middle, `w` the opening's width and `h` its height.
const arch = (cx: number, base: number, w: number, h: number, ring: number): string => {
  const spring = base - h * 0.55
  const r = w * 0.52
  const left = cx - w * 0.4
  const right = cx + w * 0.4
  const curve = `M${left} ${spring} A${r} ${r} 0 1 1 ${right} ${spring}`
  const length = Math.round(Math.PI * r * 1.25)
  const step = Math.max(2.2, length / 14)

  return [
    `<path class="vc" d="${curve}" stroke-width="${ring}" fill="none"/>`,
    `<path class="vr" d="${curve}" stroke-width="${ring}" stroke-dasharray="${step} ${step}" fill="none"/>`,
    `<path class="op" d="M${left} ${base} V${spring} A${r} ${r} 0 1 1 ${right} ${spring} V${base} Z"/>`,
  ].join('')
}

// An orange tree: a short trunk, a round dark-green crown and a scatter of oranges.
const orangeTree = (x: number, size: number): string => {
  const oranges = [
    [-0.4, -0.2],
    [0.1, -0.5],
    [0.42, -0.05],
    [-0.1, -0.02],
    [0.3, -0.38],
  ]
    .map(([dx = 0, dy = 0]) => `<circle class="or" cx="${x + dx * size}" cy="${G - size * 1.2 + dy * size}" r="${Math.max(1.8, size * 0.07)}"/>`)
    .join('')

  return `<rect class="tk" x="${x - 2}" y="${G - size * 0.7}" width="4" height="${size * 0.7}"/><circle class="lf" cx="${x}" cy="${G - size * 1.15}" r="${size * 0.55}"/>${oranges}`
}

const STARS = Array.from({ length: 26 }, (_, i) => {
  const x = (i * 59 + 23) % 400
  const y = (i * 97 + 11) % 520
  const r = 2 + ((i * 3) % 4) * 0.9
  const duration = 5 + ((i * 3) % 5)
  const delay = -((i * 5) % 9)
  const d = `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`

  return `<path class="s" d="${d}" style="animation-duration:${duration}s;animation-delay:${delay}s"/>`
}).join('')

// The wall of the Mezquita: stone, with its pointed battlements, buttresses and great horseshoe doors.
const MERLONS = Array.from({ length: 21 }, (_, i) => `M${i * 10} ${G - 112} l5 -9 l5 9 Z`).join('')

// The bell tower: a tall shaft with two levels of arched openings, a cornice, a smaller lantern, a dome and a statue.
const TOWER = [
  // The tower is drawn tall and squeezed to fit the visible band, with its foot kept on the top of the wall.
  `<g transform="translate(0 ${G - 112}) scale(1 0.72) translate(0 ${-(G - 112)})">`,
  `<rect class="st" x="148" y="${G - 196}" width="32" height="84"/>`,
  `<rect class="sts" x="170" y="${G - 196}" width="10" height="84"/>`,
  `<path class="op" d="M155 ${G - 130} v-14 q4 -6 8 0 v14 Z M167 ${G - 130} v-14 q4 -6 8 0 v14 Z M155 ${G - 166} v-14 q4 -6 8 0 v14 Z M167 ${G - 166} v-14 q4 -6 8 0 v14 Z"/>`,
  `<rect class="sts" x="145" y="${G - 200}" width="38" height="5"/>`,
  `<rect class="st" x="153" y="${G - 218}" width="22" height="18"/>`,
  `<path class="op" d="M160 ${G - 205} v-9 q4 -5 8 0 v9 Z"/>`,
  `<path class="dm" d="M151 ${G - 218} Q164 ${G - 238} 177 ${G - 218} Z"/>`,
  `<rect class="st" x="162.6" y="${G - 246}" width="2.8" height="9"/><circle class="st" cx="164" cy="${G - 248}" r="2.4"/>`,
  `<path class="lit" d="M158 ${G - 138} h2 v5 h-2 Z M170 ${G - 174} h2 v5 h-2 Z"/>`,
  '</g>',
].join('')

const SCENE = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">',
  '<defs>',
  '<linearGradient id="co-day" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc3e0"/><stop offset="0.7" stop-color="#f6e5c4"/><stop offset="1" stop-color="#f9ead0"/></linearGradient>',
  '<linearGradient id="co-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070812"/><stop offset="0.7" stop-color="#1a1a33"/><stop offset="1" stop-color="#2b2338"/></linearGradient>',
  '</defs>',
  '<style>',
  '.night{display:none}',
  '.st{fill:#dcb980}.sts{fill:#c29d62}.rt{fill:#c2603a}.dm{fill:#b9764a}.op{fill:#4a2f22}',
  '.vc{stroke:#f3e7cf}.vr{stroke:#b3352c}',
  '.pa{fill:#e8cf9d}.pas{fill:#cfae75}.gnd{fill:#c9a56a}',
  '.tk{fill:#5a4028}.lf{fill:#3f7a45}.or{fill:#f08a24}.co{fill:#a8845c}',
  '.cl{fill:#ffffff;opacity:.7;animation:drift 85s ease-in-out infinite alternate}',
  '@keyframes drift{from{transform:translateX(-22px)}to{transform:translateX(22px)}}',
  '.s{fill:#f6ecdf;animation-name:tw;animation-timing-function:ease-in-out;animation-iteration-count:infinite}',
  '@keyframes tw{0%,100%{opacity:.15}50%{opacity:1}}',
  '.lit{fill:#ffd37a;opacity:0;animation:glow 7s ease-in-out infinite}',
  '@keyframes glow{0%,100%{opacity:.6}50%{opacity:1}}',
  // At night the stone is floodlit gold, the arches glow behind their stripes, and the oranges stay warm in the dark.
  '@media (prefers-color-scheme:dark){.day{display:none}.night{display:inline}.st{fill:#9a7a4a}.sts{fill:#6a5232}.rt{fill:#6a3a2a}.dm{fill:#7a4c33}.op{fill:#2a1810}.vc{stroke:#c9b48c}.vr{stroke:#8a2a26}.pa{fill:#7a6544}.pas{fill:#58472e}.gnd{fill:#272028}.tk{fill:#1c1510}.lf{fill:#16301b}.or{fill:#d9751c}.co{fill:#54442f}.cl{opacity:.1}.lit{opacity:.95}}',
  // Asked to reduce motion, the clouds and lights rest and the stars stay still.
  '@media (prefers-reduced-motion:reduce){.cl,.lit,.s{animation:none}}',
  '</style>',
  '<rect class="day" width="400" height="800" fill="url(#co-day)"/>',
  '<rect class="night" width="400" height="800" fill="url(#co-night)"/>',
  `<g class="night">${STARS}<circle cx="268" cy="330" r="17" fill="#f3e6c8" opacity=".92"/></g>`,
  '<circle class="day" cx="268" cy="334" r="22" fill="#fff3c4" opacity=".95"/>',
  `<path class="cl" d="M220 ${G - 150} q10 -7 24 0 q12 -7 26 0 q-8 7 -24 6 q-16 3 -26 -6 Z"/>`,
  // The courtyard arcade at the right: a wall, a parapet and a row of striped horseshoe arches on slim columns.
  `<rect class="pa" x="226" y="${G - 76}" width="174" height="76"/><rect class="pas" x="226" y="${G - 80}" width="174" height="6"/>`,
  `<path class="pas" d="${Array.from({ length: 18 }, (_, i) => `M${226 + i * 10} ${G - 80} v-5 h5 v5 Z`).join('')}"/>`,
  ...Array.from({ length: 6 }, (_, i) => arch(240 + i * 28, G, 22, 50, 6)),
  `<path class="pas" d="${Array.from({ length: 7 }, (_, i) => `M${226 + i * 28} ${G} v-54 h3 v54 Z`).join('')}"/>`,
  `<path class="lit" d="${Array.from({ length: 6 }, (_, i) => `M${238.5 + i * 28} ${G - 14} h3 v8 h-3 Z`).join('')}"/>`,
  // The walls of the Mezquita at the left, with their pointed battlements and great doors, and the tiled roof behind.
  `<path class="rt" d="M0 ${G - 112} V${G - 136} H132 L146 ${G - 112} Z"/>`,
  `<path class="dm" d="M30 ${G - 136} Q60 ${G - 160} 90 ${G - 136} Z"/>`,
  `<rect class="st" x="0" y="${G - 112}" width="212" height="112"/><rect class="sts" x="0" y="${G - 14}" width="212" height="14"/>`,
  `<path class="st" d="${MERLONS}"/>`,
  `<path class="sts" d="M62 ${G - 112} v112 h5 v-112 Z M118 ${G - 112} v112 h5 v-112 Z M196 ${G - 112} v112 h5 v-112 Z"/>`,
  arch(30, G - 14, 30, 58, 7),
  arch(92, G - 14, 30, 58, 7),
  `<path class="lit" d="M26 ${G - 36} h3 v8 h-3 Z M88 ${G - 36} h3 v8 h-3 Z"/>`,
  TOWER,
  // The orange trees of the courtyard.
  orangeTree(220, 40),
  orangeTree(396, 46),
  orangeTree(212, 30),
  '<rect class="gnd" x="0" y="' + G + '" width="400" height="295"/>',
  '</svg>',
].join('')

// The glass frosts the panels over the scene: the desktop app blurs what is behind a panel by `blur` points and
// lays a veil over it. The scene shows sharp outside the panels and softened behind them.
const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'cordoba', glass: { blur: 14, opacity: 0.55 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // While you build: the line that would stop Desktop painting this look.
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="The Mezquita of Cordoba: its bell tower and walls with horseshoe doors, and a courtyard arcade of red and white arches with orange trees" isInteractive />
  })
}
