import { useEffect, useRef, useState, useCallback } from 'react'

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
    (a) => `<circle transform="rotate(${a})" cy="${-r * .55}" r="${r * .62}" fill="${c}" opacity=".85"/>`,
  ).join('')
  return `<g transform="translate(${x} ${y})">${circles}<circle r="${r * .62}" fill="#7d2632"/><path d="M${-r * .4} 0A${r * .4} ${r * .4} 0 1 1 ${r * .2} ${r * .3}M${-r * .2} ${r * .1}A${r * .22} ${r * .22} 0 1 1 ${r * .15} ${r * .05}" fill="none" stroke="#f3c9cc" stroke-width="2"/></g>`
}

const Flowers = ({ side }) => {
  const leaves = [
    [20,20,10,'#8c2f39'],[30,55,40,'#b0525c'],[10,70,-10,'#8c2f39'],
    [75,35,-35,'#b9c9d6'],[135,20,-70,'#d9a3a8'],[210,10,-55,'#b9c9d6'],
    [265,20,60,'#8c2f39'],[345,40,25,'#b9c9d6'],[385,30,-10,'#d9a3a8'],
    [375,75,15,'#b9c9d6'],
  ].map((a) => leaf(...a, 1.2)).join('')
  const roses = [
    rose(45,22,28,'#c97880'),rose(105,14,30,'#9d3b47'),
    rose(165,8,22,'#eadde3'),rose(245,6,20,'#c97880'),
    rose(300,18,32,'#9d3b47'),rose(362,10,24,'#eadde3'),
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

function useReveal(opened) {
  const refs = useRef([])
  useEffect(() => {
    if (!opened) return
    const obs = new IntersectionObserver(
      (list) => list.forEach((x) => {
        if (x.isIntersecting) {
          x.target.classList.add('seen')
          obs.unobserve(x.target)
        }
      }),
      { threshold: 0.1 },
    )
    refs.current.forEach((el, i) => {
      if (el) {
        el.style.transitionDelay = `${0.8 + i * 0.2}s`
        obs.observe(el)
      }
    })
    return () => obs.disconnect()
  }, [opened])
  return refs
}

function useMusic(playing) {
  const ctxRef = useRef(null)
  const timerRef = useRef(null)
  const stepRef = useRef(0)

  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    if (!playing) return
    try {
      if (!ctxRef.current) {
        ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      ctxRef.current.resume()
      const ctx = ctxRef.current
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
    } catch (e) {}
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [playing])
}

function useCountdown() {
  const [cd, setCd] = useState({ d: 0, h: 0, m: 0 })
  useEffect(() => {
    const update = () => {
      const s = Math.max(0, (new Date(EVENT_DATE).getTime() - Date.now()) / 1000)
      setCd({ d: (s / 86400) | 0, h: ((s / 3600) % 24) | 0, m: ((s / 60) % 60) | 0 })
    }
    update()
    const id = setInterval(update, 30000)
    return () => clearInterval(id)
  }, [])
  return cd
}

function usePetals(opened) {
  useEffect(() => {
    if (!opened) return
    const id = setInterval(() => {
      if (document.hidden) return
      const p = document.createElement('div')
      p.className = 'petal'
      p.style.left = Math.random() * 100 + 'vw'
      p.style.animationDuration = 6 + Math.random() * 5 + 's'
      p.onanimationend = () => p.remove()
      document.body.append(p)
    }, 700)
    return () => clearInterval(id)
  }, [opened])
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [playing, setPlaying] = useState(false)
  const refs = useReveal(opened)
  const cd = useCountdown()
  useMusic(playing)
  usePetals(opened)

  useEffect(() => {
    if (!opened) return
    document.body.classList.add('opened')
    window.scrollTo(0, 0)
    setPlaying(true)
    return () => document.body.classList.remove('opened')
  }, [opened])

  const setRef = (i) => (el) => { if (el) refs.current[i] = el }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(VENUE)}`
  const calUrl =
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent('Walima of Ahmed and Bushra')}` +
    `&dates=20270123T140000Z/20270123T170000Z` +
    `&location=${encodeURIComponent(VENUE)}`

  return (
    <>
      {!opened && (
        <div id="cover">
          <div className="env paper">
            <p className="caps" style={{ fontSize: '0.9rem', margin: 0 }}>Walima invitation</p>
            <div style={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span className="cover-name">{COUPLE.groom}</span>
              <span className="cover-amp">&amp;</span>
              <span className="cover-name">{COUPLE.bride}</span>
            </div>
            <button className="btn" onClick={() => setOpened(true)}>Open invitation</button>
          </div>
        </div>
      )}

      <main className="max-w-md mx-auto px-4 py-8">
        <article className="paper" style={{ padding: '9rem 1.25rem' }}>
          <Flowers side="top" />
          <Flowers side="bottom" />

          <p className="reveal caps" ref={setRef(0)}>{PARENTS}</p>
          <p className="reveal caps mt-4 text-sm" ref={setRef(1)}>joyfully invite you to the Walima of their son</p>
          <h1 className="reveal content-name mt-4" ref={setRef(2)}>{COUPLE.groom}</h1>
          <p className="reveal text-2xl" ref={setRef(3)}>&amp;</p>
          <h2 className="reveal content-name" ref={setRef(4)}>{COUPLE.bride}</h2>

          <div className="reveal flex items-center justify-center gap-4 mt-8 text-xl caps" ref={setRef(5)}>
            <span>Jan.</span>
            <span className="border-x border-black px-4 text-5xl">23</span>
            <span>2027</span>
          </div>

          <p className="reveal caps mt-4" ref={setRef(6)}>Saturday at 7 o&rsquo;clock in the evening</p>
          <p className="reveal text-3xl mt-4" ref={setRef(7)}>{VENUE}</p>

          <div className="reveal flex flex-wrap justify-center gap-3 mt-6" ref={setRef(8)}>
            <a className="btn" target="_blank" rel="noopener noreferrer" href={mapsUrl}>View map</a>
            <a className="btn" target="_blank" rel="noopener noreferrer" href={calUrl}>Add to calendar</a>
          </div>

          <div className="reveal mt-8" ref={setRef(9)} id="count">
            <div className="countdown">
              <div className="countdown-item">
                <span className="countdown-number">{cd.d}</span>
                <span className="countdown-label">Days</span>
              </div>
              <div className="countdown-item">
                <span className="countdown-number">{cd.h}</span>
                <span className="countdown-label">Hours</span>
              </div>
              <div className="countdown-item">
                <span className="countdown-number">{cd.m}</span>
                <span className="countdown-label">Minutes</span>
              </div>
            </div>
            <p className="countdown-togo">to go</p>
          </div>
        </article>
      </main>

      <button id="mute" className="btn mute-btn" onClick={() => setPlaying(!playing)}>
        {playing ? 'Pause music' : 'Play music'}
      </button>
    </>
  )
}
