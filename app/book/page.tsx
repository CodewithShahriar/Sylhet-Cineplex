'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Eye, Info, Maximize2, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { getMovie } from '../../lib/movies';
import { rows, seats, Seat, viewFor } from '../../lib/seats';
import TicketModal from '../../components/TicketModal';
import { DEMO_DATES, makeBookingId, makeShowId, occupiedSeatIds, readStore, updateStore } from '../../lib/booking-store';
import { useBookingStore } from '../../lib/use-booking-store';

const CinemaScene = dynamic(() => import('../../components/CinemaScene'), {
  ssr: false,
  loading: () => (
    <div className="scene-loading">
      Preparing your auditorium<span>✦</span>
    </div>
  ),
});

function BookContent() {
  const params = useSearchParams();
  const store = useBookingStore();
  const movie = store.catalog.find((item) => item.slug === params.get('movie')) ?? getMovie(params.get('movie'));
  const showtime = params.get('time') || (movie.slug === 'toofan' ? movie.showtimes[2] ?? movie.showtimes[0] : movie.showtimes[0]);
  const dayIndex = Math.min(2, Math.max(0, Number(params.get('day') || 0)));
  const showDate = params.get('date') || DEMO_DATES[dayIndex];
  const showDateLabel = new Date(`${showDate}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase();
  const currentShow = store.shows.find((item) => item.movieSlug === movie.slug && item.date === showDate && item.time === showtime);
  const showHall = currentShow?.hall ?? movie.hall;
  const showId = currentShow?.id ?? makeShowId(movie.slug, showHall, showDate, showtime);
  const bookedIds = occupiedSeatIds(store, showId);
  const blockedIds = new Set(store.blockedSeats[showId] ?? []);
  const showSeats = seats.map((seat) => ({ ...seat, type: store.seatTypes[showId]?.[seat.id] ?? seat.type, taken: bookedIds.has(seat.id) || blockedIds.has(seat.id) }));
  const seatPrice = (seat: Seat) => seat.type === 'Recliner' ? currentShow?.reclinerPrice ?? 750 : currentShow?.standardPrice ?? 450;

  const [selected, setSelected] = useState<string[]>([]);
  const [overview, setOverview] = useState(false);
  const [previewClosed, setPreviewClosed] = useState(false);
  const [muted, setMuted] = useState(true);
  const manualAudioRef = useRef(false);
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const unlockAudio = () => {
      if (!manualAudioRef.current) setMuted(false);
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    return () => window.removeEventListener('pointerdown', unlockAudio);
  }, []);
  const active = showSeats.find((s) => s.id === selected[selected.length - 1] && !s.taken) ?? null;
  const chosen = useMemo(() => showSeats.filter((s) => selected.includes(s.id) && !s.taken), [showSeats, selected]);
  const total = chosen.reduce((sum, s) => sum + seatPrice(s), 0);
  const view = active ? viewFor(active) : null;

  const toggle = (s: Seat) => {
    const liveSeat = showSeats.find((item) => item.id === s.id);
    if (!liveSeat || liveSeat.taken || currentShow?.enabled === false) return;
    const removing = selected.includes(s.id);
    if (!removing) setOverview(false);
    if (!removing) setPreviewClosed(false);
    setSelected((prev) => (removing ? prev.filter((id) => id !== s.id) : [...prev, s.id]));
  };

  return (
    <main className="experience">
      <section className="visual">
        <CinemaScene active={active} selectedIds={selected} overview={overview} muted={muted} />
        <header className="brand">
          <Link className="wordmark" href="/">
            <img className="brand-logo" src="/images/sylhet-cineplex-symbol.png" alt="" />
            <span>
              SYLHET<span className="brand-light"> CINEPLEX</span>
            </span>
          </Link>
          <div className="brand-right">
            <Link href="/" className="back-home-pill">
              <ArrowLeft size={11} /> HOME
            </Link>
            <span className="live-dot" /> IMMERSIVE SEATING <span className="brand-divider" /> {showHall.toUpperCase()}
          </div>
        </header>
        <div className="scene-controls">
          <button className="view-toggle-btn" onClick={() => { manualAudioRef.current = true; setMuted((m) => !m); }} aria-label={muted ? 'Unmute trailer' : 'Mute trailer'}>
            {muted ? <><VolumeX size={13} /> SOUND OFF</> : <><Volume2 size={13} /> SOUND ON</>}
          </button>
          {active && (
            <button className="view-toggle-btn" onClick={() => setOverview((v) => !v)}>
              {overview ? (
                <>
                  <Eye size={13} />
                  VIEW FROM {active.id}
                </>
              ) : (
                <>
                  <Maximize2 size={13} />
                  FULL HALL VIEW
                </>
              )}
            </button>
          )}
        </div>
        {(!active || overview) && (
          <div className="visual-caption">
            <span>
              THE PERFECT VIEW, <em>FOUND.</em>
            </span>
            <span>
              {movie.title.toUpperCase()} · {movie.format.toUpperCase()} · SYLHET
            </span>
          </div>
        )}
        {active && !overview && view && !previewClosed && (
          <motion.div className="view-overlay" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="overlay-head">
              <span>
                <i className="live-dot" /> VIEW FROM {active.id}
              </span>
              <div className="overlay-head-actions"><span>LIVE PREVIEW</span><button className="overlay-close" aria-label="Close seat view preview" title="Close preview" onClick={() => setPreviewClosed(true)}><X size={13}/></button></div>
            </div>
            <div className="overlay-grid">
              <div>
                <strong>
                  {view.distance.toFixed(1)}
                  <small>m</small>
                </strong>
                <label>TO SCREEN</label>
              </div>
              <div>
                <strong>
                  {Math.round(view.fov)}
                  <small>°</small>
                </strong>
                <label>FIELD OF VIEW</label>
              </div>
              <div>
                <strong>
                  1.2<small>m</small>
                </strong>
                <label>EYE HEIGHT</label>
              </div>
            </div>
            <div className={`category ${view.category === 'Sweet Spot' ? 'sweet' : ''}`}>
              <Sparkles size={13} />
              {view.category.toUpperCase()}
            </div>
          </motion.div>
        )}
        {!active && (
          <div className="scene-hint">
            <span>SELECT A SEAT TO STEP INSIDE</span>
            <ArrowDown size={13} />
          </div>
        )}
      </section>
      <section className="booking">
        <div className="booking-inner">
          <div className="booking-top">
            <div>
              <div className="eyebrow">{movie.title.toUpperCase()} · {movie.format.toUpperCase()}</div>
              <h1>
                Choose your <em>seat.</em>
              </h1>
            </div>
            <div className="session">
              <span>
                {showHall.toUpperCase()} <b>·</b> {showDateLabel} <b>·</b> {showtime}
              </span>
            </div>
          </div>
          <div className="map-area">
            <div className="screen-direction">
              <span /> SCREEN <span />
            </div>
            <div className="screen-arc" />
            <div className="seat-grid" aria-label="Choose a cinema seat">
              {rows.map((row, r) => (
                <div className="seat-row" key={row}>
                  <span className="row-label">{row}</span>
                  <div className="seat-cells">
                    {showSeats
                      .filter((s) => s.row === r)
                      .flatMap((s) => {
                        const btn = (
                          <button
                            key={s.id}
                            className={`seat ${s.taken ? (blockedIds.has(s.id) ? 'blocked' : 'taken') : ''} ${s.type === 'Recliner' ? 'recliner' : ''} ${
                              selected.includes(s.id) ? 'selected' : ''
                            }`}
                            disabled={s.taken || currentShow?.enabled === false}
                            onClick={() => toggle(s)}
                            title={`${s.id} · ${s.type} · ৳${seatPrice(s)}`}
                            aria-label={`${s.id}, ${s.type}, ${
                              blockedIds.has(s.id) ? 'blocked' : s.taken ? 'booked' : selected.includes(s.id) ? 'selected' : 'available'
                            }, ৳${seatPrice(s)}`}
                          >
                            <span>{s.col + 1}</span>
                          </button>
                        );
                        return s.col === 6 ? [btn, <span key={`${row}-aisle`} className="aisle-gap" aria-hidden="true" />] : [btn];
                      })}
                  </div>
                  <span className="row-label">{row}</span>
                </div>
              ))}
            </div>
            <div className="legend">
              <span>
                <i className="key available" />
                Available
              </span>
              <span>
                <i className="key key-taken" />
                Taken
              </span>
              <span>
                <i className="key key-selected" />
                Selected
              </span>
              <span>
                <i className="key key-recliner" />
                Recliner +৳300
              </span>
              <span className="seat-note">
                <Info size={12} />
                Hover for seat details
              </span>
            </div>
          </div>
          <div className="pricing-note">
            <span>
              STANDARD <b>BDT {currentShow?.standardPrice ?? 450}</b>
            </span>
            <span>
              RECLINER <b>BDT {currentShow?.reclinerPrice ?? 750}</b>
            </span>
            <span className="pricing-spacer" />
            <span>ALL PRICES INCLUDE TAX</span>
          </div>
        </div>
        <footer className="checkout">
          <div className="selection-summary">
            <span className="checkout-label">
              YOUR SEATS <b>{chosen.length.toString().padStart(2, '0')}</b>
            </span>
            <div className="selected-tags">
              {chosen.length ? (
                chosen.map((s) => (
                  <button key={s.id} onClick={() => toggle(s)} title={`Remove ${s.id}`}>
                    {s.id}
                    <X size={11} />
                  </button>
                ))
              ) : (
                <span className="empty-seats">Choose a seat to begin</span>
              )}
            </div>
          </div>
          <div className="checkout-total">
            <span>
              TOTAL <small>BDT</small>
            </span>
            <strong>৳{total}</strong>
          </div>
          <button className="book-button" disabled={!chosen.length} onClick={() => setConfirm(true)}>
            CONTINUE <ArrowRight size={15} />
          </button>
        </footer>
        <TicketModal
          open={confirm}
          chosen={chosen}
          total={total}
          movieTitle={movie.title}
          showtime={showtime}
          showDate={showDate}
          hall={showHall}
          format={movie.format}
          onClose={() => setConfirm(false)}
          priceForSeat={seatPrice}
          onComplete={(customer, bookingId) => {
            const latest = readStore();
            const occupied = occupiedSeatIds(latest, showId);
            if (chosen.some((seat) => occupied.has(seat.id) || (latest.blockedSeats[showId] ?? []).includes(seat.id))) {
              window.alert('One of your selected seats is no longer available. Please choose again.');
              setSelected([]);
              setConfirm(false);
              return;
            }
            updateStore((data) => ({ ...data, bookings: [...data.bookings, {
              id: bookingId, customerName: customer.name, email: customer.email, phone: customer.phone,
              showId, movieSlug: movie.slug, movieTitle: movie.title, hall: showHall, showDate, showTime: showtime,
              seatIds: chosen.map((seat) => seat.id), seatTypes: Object.fromEntries(chosen.map((seat) => [seat.id, seat.type])),
              total, status: 'Confirmed', createdAt: new Date().toISOString(),
            }] }));
            setSelected([]);
            setOverview(false);
            setConfirm(false);
          }}
        />
      </section>
    </main>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="scene-loading">Preparing your auditorium<span>✦</span></div>}>
      <BookContent />
    </Suspense>
  );
}
