import { useEffect, useState } from 'react'

export default function HeroSlider({ slides = [], delay = 5000 }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = slides.length

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (paused || reduceMotion || total < 2) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % total), delay)
    return () => clearTimeout(timer)
  }, [index, paused, total, delay])

  if (!total) return null

  const go = (step) => setIndex((i) => (i + step + total) % total)

  return (
    <section
      className="slider"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      {slides.map((slide, i) => (
        <div
          key={i}
          className={i === index ? 'slide active' : 'slide'}
          style={slide.image ? {
            backgroundImage: `linear-gradient(#0008, #0008), url("${import.meta.env.BASE_URL}${slide.image}")`,
          } : undefined}
        >
          <h1>{slide.title}</h1>
          <p>{slide.text}</p>
        </div>
      ))}

      {total > 1 && (
        <>
          <button className="arrow prev" onClick={() => go(-1)} aria-label="Previous slide">‹</button>
          <button className="arrow next" onClick={() => go(1)} aria-label="Next slide">›</button>
          <div className="dots">
            {slides.map((_, i) => (
              <button
                key={i}
                className={i === index ? 'active' : ''}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}