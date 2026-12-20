'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, Coffee, Eye, Film, MapPin, Phone, Sparkles, Speaker, Ticket } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DEMO_DATES } from '../lib/booking-store';
import { useBookingStore } from '../lib/use-booking-store';

const FORMATS = ['All', 'IMAX', 'Dolby Atmos', '2D Digital'] as const;
const DEFAULT_BOOK_URL = '/book?movie=toofan&time=19:30&day=0';
const dateLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

export default function HomePage() {
  const store = useBookingStore();
  const [formatFilter, setFormatFilter] = useState<(typeof FORMATS)[number]>('All');
  const [activeDay, setActiveDay] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [carouselPaused, setCarouselPaused] = useState(false);

  const showDates = [...new Set(store.shows.filter((show) => show.enabled).map((show) => show.date))].sort();
  const activeDate = showDates[Math.min(activeDay, Math.max(0, showDates.length - 1))] ?? DEMO_DATES[0];
  const movies = store.catalog.filter((movie) => movie.enabled).map((movie) => ({ ...movie, showtimes: store.shows.filter((show) => show.movieSlug === movie.slug && show.date === activeDate && show.enabled).map((show) => show.time).sort() })).filter((movie) => movie.showtimes.length > 0);
  const dayName = activeDate === DEMO_DATES[0] ? 'Today, ' : '';
  const visibleMovies = formatFilter === 'All' ? movies : movies.filter((m) => m.format === formatFilter);

  useEffect(() => {
    const viewport = carouselRef.current;
    if (!viewport || visibleMovies.length < 2 || carouselPaused) return;
    const timer = window.setInterval(() => {
      const firstCard = viewport.querySelector<HTMLElement>('.lp-movie-card');
      if (!firstCard) return;
      const gap = Number.parseFloat(getComputedStyle(viewport).columnGap || '0');
      const step = firstCard.getBoundingClientRect().width + gap;
      const halfway = viewport.scrollWidth / 2;
      if (viewport.scrollLeft + viewport.clientWidth >= halfway - 2) {
        viewport.scrollTo({ left: 0, behavior: 'auto' });
        requestAnimationFrame(() => viewport.scrollBy({ left: step, behavior: 'smooth' }));
      } else {
        viewport.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3600);
    return () => window.clearInterval(timer);
  }, [visibleMovies.length, carouselPaused]);

  useEffect(() => {
    carouselRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  }, [formatFilter]);

  return (
    <div className="landing">
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <Link className="wordmark" href="/">
            <img className="brand-logo" src="/images/sylhet-cineplex-logo.png" alt="Sylhet Cineplex" />
            <span>
              SYLHET<span className="brand-light"> CINEPLEX</span>
            </span>
          </Link>
          <div className="lp-links">
            <a href="#now-showing">Now Showing</a>
            <a href="#showtimes">Showtimes</a>
            <a href="#experiences">Experiences</a>
            <a href="#visit">Visit Us</a>
          </div>
          <Link href={DEFAULT_BOOK_URL} className="lp-nav-cta">
            BUY TICKETS <ArrowRight size={13} />
          </Link>
        </div>
      </nav>

      <header className="lp-hero">
        <img src="/images/hero-hall.jpg" alt="Sylhet Cineplex Auditorium" className="lp-hero-bg" />
        <div className="lp-hero-scrim" />
        <div className="lp-hero-content">
          <div className="lp-eyebrow">
            <span className="live-dot" /> ZINDABAZAR, SYLHET · IMAX &amp; DOLBY ATMOS
          </div>
          <h1>
            <span className="lp-hero-title-main">Cinema, <em>Elevated.</em></span>
            <span className="lp-hero-title-sub">Preview every seat in 3D.</span>
          </h1>
          <p>
            Experience 4K Laser IMAX, 64-channel Dolby Atmos, and tiered stadium seating in the heart of Sylhet.
            Step inside the auditorium in 3D before you book.
          </p>
          <div className="lp-hero-actions">
            <Link href={DEFAULT_BOOK_URL} className="book-button lp-primary-btn">
              <Ticket size={15} /> BUY TICKETS NOW <ArrowRight size={15} />
            </Link>
            <a href="#now-showing" className="lp-secondary-btn">
              EXPLORE NOW SHOWING
            </a>
          </div>

          <div className="lp-hero-stats">
            <div>
              <strong>4K Laser</strong>
              <span>IMAX PROJECTION</span>
            </div>
            <div>
              <strong>64-Ch</strong>
              <span>DOLBY ATMOS AUDIO</span>
            </div>
            <div>
              <strong>126 Seats</strong>
              <span>TIERED STADIUM HALL</span>
            </div>
            <div>
              <strong>3D View</strong>
              <span>LIVE SEAT PREVIEW</span>
            </div>
          </div>
        </div>
      </header>

      <section id="now-showing" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <div>
              <div className="eyebrow">IN THEATERS TODAY</div>
              <h2>
                Now <em>Showing.</em>
              </h2>
            </div>
            <div className="lp-filter-pills" role="tablist" aria-label="Filter by format">
              {FORMATS.map((f) => (
                <motion.button
                  key={f}
                  className={formatFilter === f ? 'active' : ''}
                  onClick={() => setFormatFilter(f)}
                  whileTap={{ scale: 0.96 }}
                >
                  {f}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="lp-carousel-controls">
            <span>NOW PLAYING <i /> {String(visibleMovies.length).padStart(2, '0')} FILMS</span>
            <div><button aria-label="Previous movie" onClick={() => { const el = carouselRef.current; const card = el?.querySelector<HTMLElement>('.lp-movie-card'); if (el && card) el.scrollBy({ left: -(card.offsetWidth + 20), behavior: 'smooth' }); }}>←</button><button aria-label="Next movie" onClick={() => { const el = carouselRef.current; const card = el?.querySelector<HTMLElement>('.lp-movie-card'); if (el && card) el.scrollBy({ left: card.offsetWidth + 20, behavior: 'smooth' }); }}>→</button></div>
          </div>
          <div className="lp-movie-grid" ref={carouselRef} onMouseEnter={() => setCarouselPaused(true)} onMouseLeave={() => setCarouselPaused(false)} onFocusCapture={() => setCarouselPaused(true)} onBlurCapture={() => setCarouselPaused(false)}>
            {[...visibleMovies, ...visibleMovies].map((m, index) => (
              <motion.article className="lp-movie-card lp-poster-card" key={`${m.slug}-${index}`} layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -6 }} transition={{ duration: 0.24 }}>
                <div className="lp-poster-full" style={{ '--accent': m.accent } as React.CSSProperties}>
                  {m.posterImage ? (
                    <img src={m.posterImage} alt={m.title} className="lp-poster-img" />
                  ) : (
                    <div className="lp-poster-art">
                      <Film size={32} />
                      <span>{m.title}</span>
                    </div>
                  )}
                  <div className="lp-poster-scrim" />
                  <div className="lp-poster-top">
                    <span className="lp-format-badge">{m.format}</span>
                    <span className="lp-rating-badge">{m.rating}</span>
                  </div>
                  <div className="lp-poster-overlay">
                    <div className="lp-movie-meta">
                      <span>{m.genre}</span>
                      <span>
                        <Clock size={11} /> {m.duration}
                      </span>
                    </div>
                    <h3>{m.title}</h3>
                    <p>{m.tagline}</p>

                    <div className="lp-showtimes-mini">
                      <label>{`${dayName}${dateLabel(activeDate)}`.toUpperCase()} · {m.hall.toUpperCase()}</label>
                      <div className="lp-time-chips">
                        {m.showtimes.map((t) => (
                          <Link key={t} href={`/book?movie=${m.slug}&time=${t}&date=${activeDate}`} className="lp-time-chip">
                            {t}
                          </Link>
                        ))}
                      </div>
                    </div>

                    <Link href={`/book?movie=${m.slug}&time=${m.showtimes[0]}&date=${activeDate}`} className="lp-buy-btn">
                      BUY TICKET <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="showtimes" className="lp-section lp-section-alt">
        <div className="lp-container">
          <div className="lp-section-head">
            <div>
              <div className="eyebrow">DAILY SCHEDULE</div>
              <h2>
                Today&apos;s <em>Showtimes.</em>
              </h2>
            </div>
            <div className="lp-filter-pills">
              {showDates.map((date, idx) => (
                <motion.button key={date} className={activeDate === date ? 'active' : ''} onClick={() => setActiveDay(idx)} whileTap={{ scale: 0.96 }}>
                  <Calendar size={12} /> {date === DEMO_DATES[0] ? 'Today, ' : ''}{dateLabel(date)}
                </motion.button>
              ))}
            </div>
          </div>

          <motion.div className="lp-schedule-grid" layout>
            {movies.map((m) => (
              <motion.div className="lp-sch-card" key={m.slug} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                <div className="lp-sch-thumb" style={{ '--accent': m.accent } as React.CSSProperties}>
                  {m.posterImage ? (
                    <img src={m.posterImage} alt={m.title} />
                  ) : (
                    <Film size={18} />
                  )}
                </div>
                <div className="lp-sch-content">
                  <div className="lp-sch-top">
                    <span className="lp-sch-hall">{m.hall} · {m.format}</span>
                    <span className="lp-sch-meta">{m.duration} · {m.rating}</span>
                  </div>
                  <strong>{m.title}</strong>
                  <div className="lp-sch-times">
                    {m.showtimes.map((t) => (
                      <Link key={t} href={`/book?movie=${m.slug}&time=${t}&date=${activeDate}`} className="lp-sch-btn">
                        <b>{t}</b>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="experiences" className="lp-section">
        <div className="lp-container">
          <div className="lp-section-head">
            <div>
              <div className="eyebrow">HALLS &amp; SEATING CLASSES</div>
              <h2>
                Crafted for <em>Immersion.</em>
              </h2>
            </div>
          </div>

          <div className="lp-exp-grid">
            <div className="lp-exp-card">
              <div className="lp-exp-head">
                <span className="lp-exp-num">01</span>
                <span className="lp-exp-badge">INTERACTIVE 3D</span>
              </div>
              <h3>Live 3D Seat Preview</h3>
              <p>Click any seat from Row A to Row I to inspect exact screen distance, field of view, and unobstructed sightlines before paying.</p>
              <Link href={DEFAULT_BOOK_URL} className="lp-exp-link">
                OPEN 3D AUDITORIUM <ArrowRight size={13} />
              </Link>
            </div>

            <div className="lp-exp-card">
              <div className="lp-exp-head">
                <span className="lp-exp-num">02</span>
                <span className="lp-exp-price">৳750</span>
              </div>
              <h3>Luxury Recliners</h3>
              <p>Plush extra-wide velvet recliners positioned in the auditorium&apos;s acoustic sweet spot (Rows E–I) for unmatched comfort.</p>
              <span className="lp-exp-tag">ROWS E – I · CENTER BLOCK</span>
            </div>

            <div className="lp-exp-card">
              <div className="lp-exp-head">
                <span className="lp-exp-num">03</span>
                <span className="lp-exp-price">৳450</span>
              </div>
              <h3>Standard Stadium</h3>
              <p>Precision-tiered stadium seating with 0.35m step elevation per row so every single seat enjoys a crystal-clear screen view.</p>
              <span className="lp-exp-tag">ALL PRICES INCLUDE VAT</span>
            </div>
          </div>
        </div>
      </section>

      <section id="visit" className="lp-section lp-section-alt">
        <div className="lp-container lp-visit-grid">
          <div className="lp-visit-card">
            <div className="eyebrow">CONCESSIONS &amp; LOUNGE</div>
            <h3>
              Gourmet <em>Café</em> Before the Show.
            </h3>
            <p>
              Arrive 20 minutes early for freshly popped caramel &amp; butter popcorn, loaded nachos, and artisan espresso at the Hall 03 Lounge.
            </p>
            <div className="lp-combo-row">
              <span><Coffee size={13} /> Caramel Popcorn + 2 Drinks</span>
              <b>৳420</b>
            </div>
            <div className="lp-combo-row">
              <span><Coffee size={13} /> Classic Salted Tub + Nachos</span>
              <b>৳380</b>
            </div>
          </div>

          <div className="lp-visit-card">
            <div className="eyebrow">VISIT SYLHET CINEPLEX</div>
            <h3>
              Zindabazar, <em>Sylhet.</em>
            </h3>
            <p>Level 5, Sylhet Grand Plaza, Zindabazar Point, Sylhet 3100, Bangladesh.</p>
            <div className="lp-contact-list">
              <span><MapPin size={14} /> Free Basement Parking for Ticket Holders</span>
              <span><Clock size={14} /> Box Office Open Daily: 11:30 AM – 11:00 PM</span>
              <span><Phone size={14} /> +880 1700-000310 · info@sylhetcineplex.com</span>
            </div>
            <Link href={DEFAULT_BOOK_URL} className="book-button lp-visit-btn">
              BOOK YOUR SEAT NOW <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <div className="wordmark">
            
            <span>
              SYLHET<span className="brand-light"> CINEPLEX</span>
            </span>
          </div>
          <span>© 2026 Sylhet Cineplex · Hall 01–03 · IMAX &amp; Dolby Atmos</span>
        </div>
      </footer>
    </div>
  );
}
