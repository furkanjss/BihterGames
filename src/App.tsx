import { useEffect, useRef, useState } from 'react'
import './App.css'

const LINKEDIN_URL = 'https://www.linkedin.com/company/bihtergames/'
const EMAIL = 'info@bihtergames.com'

const GAMES = [
  {
    title: 'Blind Taxi',
    steamAppId: '5666480',
    release: 'Coming February 4, 2027',
    tag: 'Online Co-op',
    blurb:
      'One of you is a blind driver, the other a co-pilot. Pick up passengers, shout directions, and try to finish the shift with money left in your pocket.',
    // Media & Creators — add a new entry per creator video.
    // format: 'short' for YouTube Shorts (9:16), 'video' for regular videos (16:9).
    creators: [
      {
        youtubeId: 'z1Y9EvGqgxI',
        format: 'short',
        name: 'Keyonas',
        url: 'https://keyonas.com',
      },
    ],
  },
] as const

// Set to true to show the Media & Creators block on game cards again.
const SHOW_CREATORS = false

const STEAM_WIDGET_WIDTH = 646
const STEAM_WIDGET_HEIGHT = 190

function SteamWidget({ appId, title }: { appId: string; title: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return

    const update = () => {
      setScale(Math.min(1, el.clientWidth / STEAM_WIDGET_WIDTH))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={wrapRef}
      className="steam-widget"
      style={{ height: STEAM_WIDGET_HEIGHT * scale }}
    >
      <iframe
        src={`https://store.steampowered.com/widget/${appId}/`}
        title={`${title} on Steam`}
        loading="lazy"
        width={STEAM_WIDGET_WIDTH}
        height={STEAM_WIDGET_HEIGHT}
        style={{ transform: `scale(${scale})` }}
      />
    </div>
  )
}

function App() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!nodes.length) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach((el) => el.classList.add('is-in'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' },
    )

    nodes.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site">
      <div className="noise" aria-hidden="true" />

      <header className={`nav ${scrolled ? 'nav--solid' : ''}`}>
        <a className="nav__brand" href="#top" onClick={closeMenu}>
          <img src="/logos/logo-lime.png" alt="bihter GAMES" width={64} height={68} />
        </a>

        <nav className={`nav__links ${menuOpen ? 'is-open' : ''}`}>
          <a href="#games" onClick={closeMenu}>
            Games
          </a>
          <a href="#studio" onClick={closeMenu}>
            Studio
          </a>
          <a href="#contact" onClick={closeMenu}>
            Contact
          </a>
          <a
            className="nav__social"
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
          >
            LinkedIn
          </a>
        </nav>

        <button
          className={`nav__burger ${menuOpen ? 'is-open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__glow" aria-hidden="true" />
          <div className="hero__grid" aria-hidden="true" />

          <div className="hero__brand">
            <img
              className="hero__logo"
              src="/logos/logo-lime.png"
              alt="bihter GAMES"
              width={420}
              height={450}
            />
          </div>

          <div className="hero__copy">
            <h1>We build worlds.</h1>
            <p>
              An independent studio crafting games around feeling, tempo, and
              moments you remember.
            </p>
            <div className="hero__actions">
              <a className="btn btn--lime" href="#games">
                See games
              </a>
              <a className="btn btn--ghost" href="#contact">
                Talk to us
              </a>
            </div>
          </div>
        </section>

        <section className="games" id="games">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Games</p>
            <h2>Our first title</h2>
            <p className="lede">
              Blind Taxi is coming to Steam. Wishlist it, then keep an eye
              out — more games are on the way.
            </p>
          </div>

          <ul className="games__list">
            {GAMES.map((game) => (
              <li key={game.steamAppId} className="game-card" data-reveal>
                <div className="game-card__meta">
                  <p className="eyebrow">{game.tag}</p>
                  <h3>{game.title}</h3>
                  <p className="game-card__release">{game.release}</p>
                  <p className="game-card__blurb">{game.blurb}</p>
                </div>
                <SteamWidget appId={game.steamAppId} title={game.title} />
                {SHOW_CREATORS && game.creators.length > 0 && (
                  <div className="creators">
                    <p className="eyebrow">Media &amp; Creators</p>
                    <ul className="creators__grid">
                      {game.creators.map((c) => (
                        <li key={c.youtubeId} className="creator">
                          <div
                            className={`creator__frame${c.format === 'short' ? ' creator__frame--short' : ''}`}
                          >
                            <iframe
                              src={`https://www.youtube-nocookie.com/embed/${c.youtubeId}`}
                              title={`${game.title} video by ${c.name}`}
                              loading="lazy"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              referrerPolicy="strict-origin-when-cross-origin"
                              allowFullScreen
                            />
                          </div>
                          <p className="creator__credit">
                            Content by{' '}
                            <a href={c.url} target="_blank" rel="noopener">
                              {c.name}
                            </a>
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="studio" id="studio">
          <div className="studio__visual" data-reveal data-reveal-from="left">
            <img
              src="/logos/logo-black.png"
              alt="bihter GAMES logo"
              width={360}
              height={380}
            />
          </div>
          <div
            className="studio__copy"
            data-reveal
            data-reveal-from="right"
            data-reveal-delay="1"
          >
            <p className="eyebrow eyebrow--dark">Studio</p>
            <h2>The Play Goes ON.</h2>
            <p>
              Bihter Games is an independent PC game studio founded by Furkan
              Çağlar, who has contributed to successful titles including
              Liar&apos;s Bar and Bombanana!. Driven by curiosity and
              creativity, the studio focuses on crafting unique and engaging
              gaming experiences.
            </p>
          </div>
        </section>

        <section className="contact" id="contact">
          <div className="contact__panel" data-reveal>
            <img
              className="contact__logo"
              src="/logos/logo-white.png"
              alt=""
              aria-hidden="true"
              width={140}
              height={150}
            />
            <h2>Let&apos;s make a game together</h2>
            <p>
              For partnerships, press, or a simple hello — our inbox is open.
            </p>
            <div className="contact__actions">
              <a className="btn btn--lime btn--email" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>
              <a
                className="btn btn--ghost"
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="footer__brand" href="#top">
          <img
            src="/logos/logo-white.png"
            alt="bihter GAMES"
            width={72}
            height={76}
          />
        </a>
        <div className="footer__links">
          <a className="footer__email" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </div>
        <p className="footer__copy">
          © {new Date().getFullYear()} Bihter Games. All rights reserved.
        </p>
      </footer>
    </div>
  )
}

export default App
