import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const COUPLE = { groom: 'Ahmed Asif Ali', bride: 'Bushra Afzaal' }
const PARENTS = 'Mr. & Mrs. Asif Mehmood'
const EVENT_DATE = '2027-01-23T19:00:00+05:00'
const VENUE = 'Dehleez Marquee'

const bass = [50, 45, 47, 42, 43, 38, 43, 45]
const chords = [
  [62, 66, 69], [61, 64, 69], [62, 66, 71], [61, 66, 69],
  [59, 62, 67], [57, 62, 66], [59, 62, 67], [61, 64, 69],
]
const violin = [78, 76, 74, 73, 71, 69, 71, 73, 74, 73, 71, 69, 67, 66, 67, 64]

const leaf = (x, y, r, c, s = 1) =>
  `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0Q14 18 0 44Q-14 18 0 0Z" fill="${c}" opacity=".85"/>`

const rose = (x, y, r, c) => {
  const circles = [0, 72, 144, 216, 288].map(
    (a) =>
      `<circle transform="rotate(${a})" cy="${-r * 0.55}" r="${r * 0.62}" fill="${c}" opacity=".85"/>`,
  ).join('')
  return `<g transform="translate(${x} ${y})">${circles}<circle r="${r * 0.62}" fill="#7d2632"/><path d="M${-r * 0.4} 0A${r * 0.4} ${r * 0.4} 0 1 1 ${r * 0.2} ${r * 0.3}M${-r * 0.2} ${r * 0.1}A${r * 0.22} ${r * 0.22} 0 1 1 ${r * 0.15} ${r * 0.05}" fill="none" stroke="#f3c9cc" stroke-width="2"/></g>`
}

const art = (side) => {
  const leaves = [
    [20, 20, 10, '#8c2f39'], [30, 55, 40, '#b0525c'], [10, 70, -10, '#8c2f39'],
    [75, 35, -35, '#b9c9d6'], [135, 20, -70, '#d9a3a8'], [210, 10, -55, '#b9c9d6'],
    [265, 20, 60, '#8c2f39'], [345, 40, 25, '#b9c9d6'], [385, 30, -10, '#d9a3a8'],
    [375, 75, 15, '#b9c9d6'],
  ]
    .map((a) => leaf(...a, 1.2))
    .join('')
  const roses = [
    rose(45, 22, 28, '#c97880'), rose(105, 14, 30, '#9d3b47'),
    rose(165, 8, 22, '#eadde3'), rose(245, 6, 20, '#c97880'),
    rose(300, 18, 32, '#9d3b47'), rose(362, 10, 24, '#eadde3'),
  ].join('')
  return (
    <svg
      className={`flowers ${side}`}
      viewBox="0 0 400 136"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: leaves + roses }}
    />
  )
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [countdown, setCountdown] = useState('')

  const audioCtxRef = useRef(null)
  const timerRef = useRef(null)
  const stepRef = useRef(0)
  const observerRef = useRef(null)
  const revealElsRef = useRef([])

  const toggleMusic = useCallback((on) => {
    setPlaying(on)
    const btn = document.getElementById('mute')
    if (btn) btn.textContent = on ? 'Pause music' : 'Play music'
    if (timerRef.current) clearInterval(timerRef.current)
    if (!on) return
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    audioCtxRef.current.resume()
    const ctx = audioCtxRef.current
    let step = stepRef.current
    const note = (m, at, len, vol) => {
      const t = ctx.currentTime + at
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'triangle'
      o.frequency.value = 440 * 2 ** ((m - 69) / 12)
      g.gain.setValueAtTime(0.001, t)
      g.gain.exponentialRampToValueAtTime(vol, t + 0.08)
      g.gain.exponentialRampToValueAtTime(0.001, t + len)
      o.connect(g).connect(ctx.destination)
      o.start(t)
      o.stop(t + len)
    }
    const beat = () => {
      note(bass[step % 8], 0, 1.8, 0.12)
      chords[step % 8].forEach((m, k) => note(m, k * 0.4, 1.2, 0.07))
      note(violin[step++ % 16], 0, 1.7, 0.12)
      stepRef.current = step
    }
    beat()
    timerRef.current = setInterval(beat, 1600)
  }, [])

  useEffect(() => {
    const update = () => {
      const s = Math.max(0, (new Date(EVENT_DATE).getTime() - Date.now()) / 1000)
      const d = (s / 86400) | 0
      const h = ((s / 3600) % 24) | 0
      const m = ((s / 60) % 60) | 0
      setCountdown(`${d} days · ${h} hours · ${m} minutes to go`)
    }
    update()
    const id = setInterval(update, 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!opened) return
    document.body.classList.add('opened')
    window.scrollTo(0, 0)
    try { toggleMusic(true) } catch (e) {}

    observerRef.current = new IntersectionObserver(
      (list) => {
        list.forEach((x) => {
          if (x.isIntersecting) {
            x.target.classList.add('seen')
            observerRef.current?.unobserve(x.target)
          }
        })
      },
      { threshold: 0.1 },
    )

    revealElsRef.current.forEach((el, i) => {
      el.style.transitionDelay = `${0.8 + i * 0.2}s`
      observerRef.current.observe(el)
    })

    const petalId = setInterval(() => {
      if (document.hidden) return
      const p = document.createElement('div')
      p.className = 'petal'
      p.style.left = Math.random() * 100 + 'vw'
      p.style.animationDuration = 6 + Math.random() * 5 + 's'
      p.onanimationend = () => p.remove()
      document.body.append(p)
    }, 700)

    return () => {
      document.body.classList.remove('opened')
      clearInterval(petalId)
      if (observerRef.current) observerRef.current.disconnect()
    }
  }, [opened, toggleMusic])

  const handleOpen = () => {
    setOpened(true)
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(VENUE)}`
  const calUrl =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent('Walima of Ahmed and Bushra')}` +
    `&dates=20270123T140000Z/20270123T170000Z` +
    `&location=${encodeURIComponent(VENUE)}`

  return (
    <>
      {!opened && (
        <div id="cover" className="fixed inset-0 z-20 flex items-center justify-center bg-[#aebfcd] transition-opacity duration-1000 delay-400">
          <div
            className="env paper flex flex-col items-center justify-center w-[min(90vw,380px)] aspect-[3/4] transition-transform duration-1200"
          >
            <p className="caps text-sm">Walima invitation</p>
            <p className="font-script text-5xl md:text-7xl my-3">{COUPLE.groom}<br />&amp; {COUPLE.bride}</p>
            <button className="btn mt-4" onClick={handleOpen}>
              Open invitation
            </button>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {opened && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-md mx-auto px-4 py-8 min-h-screen"
          >
            <article className="paper px-5 py-36 relative">
              <div className="absolute inset-x-0 top-0 h-[8.5rem] pointer-events-none animate-[breathe_5s_ease-in-out_infinite_alternate] transform-origin-top">
                {art('top')}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-[8.5rem] pointer-events-none animate-[breathe_5s_ease-in-out_infinite_alternate] -scale-y-1">
                {art('bottom')}
              </div>

              <motion.div
                className="reveal caps"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 1 }}
              >
                {PARENTS}
              </motion.div>
              <motion.div
                className="reveal caps mt-4 text-sm"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 1 }}
              >
                joyfully invite you to the Walima of their son
              </motion.div>
              <motion.h1
                className="reveal font-script text-5xl md:text-6xl mt-4"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 1 }}
              >
                {COUPLE.groom}
              </motion.h1>
              <motion.p
                className="reveal text-2xl"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4, duration: 1 }}
              >
                &amp;
              </motion.p>
              <motion.h2
                className="reveal font-script text-5xl md:text-6xl"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.6, duration: 1 }}
              >
                {COUPLE.bride}
              </motion.h2>
              <motion.div
                className="reveal flex items-center justify-center gap-4 mt-8 text-xl caps"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8, duration: 1 }}
              >
                <span>Jan.</span>
                <span className="border-x border-black px-4 text-5xl">23</span>
                <span>2027</span>
              </motion.div>
              <motion.p
                className="reveal caps mt-4"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2, duration: 1 }}
              >
                Saturday at 7 o&rsquo;clock in the evening
              </motion.p>
              <motion.p
                className="reveal text-3xl mt-4"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.2, duration: 1 }}
              >
                {VENUE}
              </motion.p>
              <motion.div
                className="reveal flex flex-wrap justify-center gap-3 mt-6"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.4, duration: 1 }}
              >
                <a
                  className="btn"
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View map
                </a>
                <a
                  className="btn"
                  href={calUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Add to calendar
                </a>
              </motion.div>
              <motion.p
                id="count"
                className="reveal text-2xl mt-8"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.6, duration: 1 }}
              >
                {countdown}
              </motion.p>
            </article>
          </motion.main>
        )}
      </AnimatePresence>

      <button
        id="mute"
        className="btn fixed bottom-3 right-3 z-10"
        onClick={() => toggleMusic(!playing)}
      >
        {playing ? 'Pause music' : 'Play music'}
      </button>

      <style>{`
        .reveal { opacity: 0; transform: translateY(40px); transition: opacity 1s, transform 1s; }
        .reveal.seen { opacity: 1; transform: none; }
        @media (prefers-reduced-motion: reduce) {
          *, .petal { animation: none !important; transition: none !important; }
          .petal { display: none; }
        }
      `}</style>
    </>
  )
}
