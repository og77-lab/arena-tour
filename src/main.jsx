import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

/* The game is laid out for a 400×800 phone and scaled uniformly to whatever screen it's on,
   so it looks the same everywhere and never needs pinch/browser zoom. Applied to <body> so
   portaled overlays and the bottom nav scale too. */
var DESIGN_W = 400, DESIGN_H = 800;
function fitScale() {
  var vw = window.innerWidth, vh = window.innerHeight;
  var s = Math.min(vw / DESIGN_W, vh / DESIGN_H);
  s = Math.max(0.72, Math.min(1.2, s));
  s = Math.round(s * 1000) / 1000;
  document.body.style.zoom = String(s);
  /* Full-height screens divide by this so 100dvh still means the real screen height after zoom */
  document.documentElement.style.setProperty('--z', String(s));
}
fitScale();
window.addEventListener('resize', fitScale);
window.addEventListener('orientationchange', fitScale);

/* ?openings on the address: the films on buttons, instead of the game */
const OpeningsPreview = lazy(() => import('./components/OpeningsPreview.jsx'))
const address = new URLSearchParams(window.location.search)
const previewOpenings = address.has('openings')
/* The demo career with an injury, to see each grade without waiting to be hurt: ?demo=knock, ?demo=bad, ?demo=elbow, ?demo=laidup, ?demo=knee (nothing to take for it), ?demo=worn (two tired riders, every match a risk) */
const hurt = (inj, fit) => d => ({ ...d, calIdx: d.calIdx + 1, player: { ...d.player, fg: fit, fr: fit, inj } });
const HURT = { knock: hurt([{ id: 'claw', left: 2, sev: 1 }], 55), bad: hurt([{ id: 'back', left: 3, sev: 2 }], 45), laidup: hurt([{ id: 'claw', left: 2, sev: 3 }], 45), elbow: hurt([{ id: 'elbow', left: 3, sev: 2 }], 45), knee: hurt([{ id: 'hamstring', left: 2, sev: 3 }], 45), worn: hurt([], 16) };
/* ?demo: the game itself with a ready-made career in its fifteenth season. ?demo=finals: the same career on the eve of the season Finals. ?demo=week: in an ordinary week, to pick a tournament. Kept in memory: no sign-in, nothing saved */
const Demo = lazy(() => Promise.all([import('./ArenaGame.jsx'), import('./engine/persistence.js'), fetch('/demo/career.json').then(r => r.json()).then(d => address.get('demo') === 'finals' ? { ...d, calIdx: d.cal.length } : address.get('demo') === 'week' ? { ...d, calIdx: d.calIdx + 1 } : HURT[address.get('demo')] ? HURT[address.get('demo')](d) : d)])
  .then(([game, saves, career]) => { saves.startDemo(career); const Arena = game.default; return { default: () => <Arena account={{ guest: true, onSignIn: () => { window.location.href = '/' } }} /> } }))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {previewOpenings ? <Suspense fallback={null}><OpeningsPreview /></Suspense> : address.has('demo') ? <Suspense fallback={null}><Demo /></Suspense> : <App />}
  </StrictMode>,
)
