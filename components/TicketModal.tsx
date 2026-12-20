'use client';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CreditCard, Printer, ShieldCheck, Smartphone, Ticket, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { price, Seat } from '../lib/seats';

type Step = 'summary' | 'payment' | 'processing' | 'confirmed';
type PayMethod = 'bKash' | 'Nagad' | 'Rocket' | 'Card';

const METHODS: { id: PayMethod; label: string; color: string; hint: string }[] = [
  { id: 'bKash', label: 'bKash', color: '#e2136e', hint: 'bKash Merchant Payment' },
  { id: 'Nagad', label: 'Nagad', color: '#f6921e', hint: 'Nagad e-Wallet Checkout' },
  { id: 'Rocket', label: 'Rocket', color: '#8c3494', hint: 'DBBL Rocket Mobile Banking' },
  { id: 'Card', label: 'Card', color: '#c52235', hint: 'Visa / Mastercard / Amex' },
];

function QrCodeSvg({ value }: { value: string }) {
  const size = 25;
  const cells = useMemo(() => {
    const grid = Array.from({ length: size }, () => Array(size).fill(false));
    const drawFinder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y++) {
        for (let x = 0; x < 7; x++) {
          const border = x === 0 || x === 6 || y === 0 || y === 6;
          const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[oy + y][ox + x] = border || inner;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(size - 7, 0);
    drawFinder(0, size - 7);
    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }
    let seed = 2166136261;
    for (let i = 0; i < value.length; i++) {
      seed ^= value.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const inTopLeft = x < 8 && y < 8;
        const inTopRight = x >= size - 8 && y < 8;
        const inBottomLeft = x < 8 && y >= size - 8;
        const onTiming = x === 6 || y === 6;
        if (inTopLeft || inTopRight || inBottomLeft || onTiming) continue;
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        grid[y][x] = (seed >>> 0) % 100 < 48;
      }
    }
    return grid;
  }, [value]);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="qr-svg" role="img" aria-label={`Ticket QR code ${value}`}>
      <rect width={size} height={size} fill="#ffffff" />
      {cells.map((row, y) =>
        row.map((on, x) => (on ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#0b0d12" /> : null))
      )}
    </svg>
  );
}

function PopcornSodaSvg() {
  return (
    <svg viewBox="0 0 110 110" className="popcorn-svg" aria-hidden="true">
      {/* Soda Cup */}
      <path d="M28 22 L20 12 L12 14" fill="none" stroke="#f5ebd6" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="14" y="34" width="32" height="5" rx="2" fill="#f5ebd6" />
      <path d="M17 39 L21 90 C21.3 93 23.5 95 26 95 L34 95 C36.5 95 38.7 93 39 90 L43 39 Z" fill="#f5ebd6" />
      <circle cx="26" cy="54" r="3" fill="#9c2230" />
      <circle cx="34" cy="61" r="4" fill="#9c2230" />
      <circle cx="27" cy="70" r="3.5" fill="#9c2230" />
      <circle cx="34" cy="80" r="2.6" fill="#9c2230" />
      <circle cx="25" cy="84" r="2" fill="#9c2230" />
      {/* Popcorn Clouds */}
      <path d="M50 38 C46 31 53 24 60 27 C64 20 75 20 79 27 C86 24 94 30 90 38 Z" fill="#f5ebd6" />
      {/* Popcorn Bucket */}
      <path d="M47 40 L93 40 L86 95 L54 95 Z" fill="#f5ebd6" />
      <path d="M56 42 L60 93 M70 42 L70 93 M84 42 L80 93" stroke="#9c2230" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="70" cy="67" r="10" fill="#f5ebd6" stroke="#9c2230" strokeWidth="3" />
    </svg>
  );
}

export default function TicketModal({
  open,
  chosen,
  total,
  movieTitle = 'Dilwale Dulhania Le Jayenge',
  showtime = '19:45',
  showDate = '2026-11-14',
  hall = 'Hall 03',
  format = 'IMAX',
  onClose,
  onComplete,
  priceForSeat,
}: {
  open: boolean;
  chosen: Seat[];
  total: number;
  movieTitle?: string;
  showtime?: string;
  showDate?: string;
  hall?: string;
  format?: string;
  onClose: () => void;
  onComplete: (customer: { name: string; email: string; phone: string }, bookingId: string) => void;
  priceForSeat?: (seat: Seat) => number;
}) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<Step>('summary');
  const [method, setMethod] = useState<PayMethod>('bKash');
  const [bookingId, setBookingId] = useState('SCX-849201');
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const getPrice = priceForSeat ?? price;

  const standardCount = chosen.filter((s) => s.type === 'Standard').length;
  const reclinerCount = chosen.filter((s) => s.type === 'Recliner').length;

  const resetAndClose = () => {
    if (step === 'confirmed') onComplete(customer, bookingId);
    setStep('summary');
    onClose();
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `SCX-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingId(id);
    setStep('processing');
    setTimeout(() => setStep('confirmed'), 1300);
  };

  const activeMethod = METHODS.find((m) => m.id === method)!;
  const qrPayload = `${bookingId}|SYLHET-CINEPLEX|${hall.toUpperCase()}|${movieTitle}|${showtime}|${chosen.map((s) => s.id).join(',')}|BDT-${total}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={step === 'processing' ? undefined : resetAndClose}
        >
          <motion.div
            className={`ticket-modal ${step === 'confirmed' ? 'ticket-modal-wide' : ''}`}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reduce ? 0.1 : 0.24 }}
            onClick={(e) => e.stopPropagation()}
          >
            {step !== 'processing' && (
              <button className="modal-close" onClick={resetAndClose} aria-label="Close">
                <X size={17} />
              </button>
            )}

            {step === 'summary' && (
              <div className="ticket-card">
                <div className="ticket-top">
                  <div className="ticket-brand-row">
                    <span className="ticket-badge">
                      <Ticket size={12} /> SYLHET CINEPLEX
                    </span>
                    <span className="ticket-hall">{hall.toUpperCase()} · {format.toUpperCase()}</span>
                  </div>
                  <h2 className="ticket-movie">{movieTitle.toUpperCase()}</h2>
                  <p className="ticket-meta">{new Date(`${showDate}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()} · {showtime} · SYLHET, BANGLADESH</p>
                </div>

                <div className="ticket-divider">
                  <span className="notch notch-l" />
                  <span className="notch notch-r" />
                </div>

                <div className="ticket-body">
                  <div className="ticket-stats">
                    <div>
                      <label>TOTAL SEATS</label>
                      <strong>{chosen.length.toString().padStart(2, '0')}</strong>
                    </div>
                    <div>
                      <label>CLASS BREAKDOWN</label>
                      <strong>
                        {standardCount > 0 ? `${standardCount} Std` : ''}
                        {standardCount > 0 && reclinerCount > 0 ? ' + ' : ''}
                        {reclinerCount > 0 ? `${reclinerCount} Rec` : ''}
                      </strong>
                    </div>
                    <div>
                      <label>TOTAL AMOUNT</label>
                      <strong className="accent-bdt">৳{total}</strong>
                    </div>
                  </div>

                  <div className="ticket-seat-list">
                    {chosen.map((s) => (
                      <div className="ticket-seat-row" key={s.id}>
                        <span className="seat-pill">{s.id}</span>
                        <span className="seat-desc">
                          Row {String.fromCharCode(65 + s.row)} · Seat {s.col + 1} · <small>{s.type}</small>
                        </span>
                        <b>৳{getPrice(s)}</b>
                      </div>
                    ))}
                  </div>

                  <div className="ticket-totals">
                    <div>
                      <span>Subtotal ({chosen.length} {chosen.length === 1 ? 'ticket' : 'tickets'})</span>
                      <span>৳{total}</span>
                    </div>
                    <div>
                      <span>VAT &amp; Booking Fee</span>
                      <span>Included</span>
                    </div>
                    <div className="grand">
                      <span>Total Payable (BDT)</span>
                      <strong>৳{total}</strong>
                    </div>
                  </div>

                  <div className="ticket-customer-fields">
                    <label>CUSTOMER DETAILS</label>
                    <div>
                      <input value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="Full name" aria-label="Customer full name" required />
                      <input type="email" value={customer.email} onChange={(event) => setCustomer({ ...customer, email: event.target.value })} placeholder="Email address" aria-label="Customer email" required />
                      <input type="tel" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} placeholder="Phone number" aria-label="Customer phone" required />
                    </div>
                  </div>

                  <button className="book-button modal-done" disabled={!customer.name.trim() || !customer.email.trim() || !customer.phone.trim()} onClick={() => setStep('payment')}>
                    PROCEED TO PAYMENT · ৳{total} <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {step === 'payment' && (
              <form className="payment-card" onSubmit={handlePay}>
                <div className="payment-head">
                  <button type="button" className="back-link" onClick={() => setStep('summary')}>
                    <ArrowLeft size={14} /> Ticket Summary
                  </button>
                  <span className="ssl-pill demo-payment-pill">DEMO PAYMENT</span>
                </div>

                <div className="payment-amount-bar">
                  <div>
                    <small>PAYING FOR {chosen.length} {chosen.length === 1 ? 'SEAT' : 'SEATS'}</small>
                    <strong>{chosen.map((s) => s.id).join(', ')}</strong>
                  </div>
                  <div className="payable-val">৳{total}</div>
                </div>

                <div className="method-tabs" role="tablist" aria-label="Payment method">
                  {METHODS.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      className={`method-tab ${method === m.id ? 'active' : ''}`}
                      style={method === m.id ? { borderColor: m.color, boxShadow: `0 0 14px ${m.color}33` } : undefined}
                      onClick={() => setMethod(m.id)}
                    >
                      {m.id === 'Card' ? <CreditCard size={14} /> : <Smartphone size={14} />}
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>

                <div className="method-banner" style={{ borderLeftColor: activeMethod.color }}>
                  <ShieldCheck size={14} style={{ color: activeMethod.color }} />
                  <span>{activeMethod.hint}</span>
                </div>

                <div className="payment-demo-note">
                  <CreditCard size={17} />
                  <span>Demo checkout only<small>No card number, mobile PIN, or OTP is requested.</small></span>
                </div>

                <button type="submit" className="book-button modal-done" style={{ background: activeMethod.color, borderColor: activeMethod.color }}>
                  SIMULATE PAYMENT · ৳{total} <ArrowRight size={15} />
                </button>
                <p className="payment-demo-footnote">No real payment will be processed.</p>
              </form>
            )}

            {step === 'processing' && (
              <div className="processing-card">
                <div className="spinner-ring" style={{ borderTopColor: activeMethod.color }} />
                <h3>Authorizing {method} Payment…</h3>
                <p>Confirming {chosen.length} {chosen.length === 1 ? 'seat' : 'seats'} (৳{total}) with Sylhet Cineplex</p>
              </div>
            )}

            {step === 'confirmed' && (
              <div className="ref-ticket-wrap">
                <div className="ref-ticket">
                  <div className="ref-ticket-left">
                    <div className="ref-inner-frame">
                      <div className="ref-stars-bar">
                        <span className="ref-cinema-name">SYLHET CINEPLEX · IMAX</span>
                        <span className="ref-paid-tag">
                          <Check size={11} /> DEMO PAYMENT
                        </span>
                      </div>

                      <div className="ref-main-content">
                        <PopcornSodaSvg />
                        <div className="ref-title-block">
                          <span className="ref-kicker">DEMO E-TICKET · NOT VALID FOR ENTRY</span>
                          <h2 className="ref-heading">{movieTitle}</h2>
                          <div className="ref-movie-sub">SYLHET, BANGLADESH · {format.toUpperCase()}</div>
                        </div>
                      </div>

                      <div className="ref-details-grid">
                        <div>
                          <small>SHOWTIME</small>
                          <b>FRI, NOV 14 · {showtime}</b>
                        </div>
                        <div>
                          <small>HALL</small>
                          <b>{hall.toUpperCase()}</b>
                        </div>
                        <div>
                          <small>SEATS ({chosen.length})</small>
                          <b>{chosen.map((s) => s.id).join(', ')}</b>
                        </div>
                        <div>
                          <small>TOTAL PAID</small>
                          <b>৳{total} BDT</b>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ref-perf">
                    <span className="ref-notch ref-notch-t" />
                    <span className="ref-perf-dots" />
                    <span className="ref-notch ref-notch-b" />
                  </div>

                  <div className="ref-ticket-right">
                    <span className="ref-stub-top">ENTRY PASS</span>
                    <div className="ref-qr-frame">
                      <QrCodeSvg value={qrPayload} />
                    </div>
                    <div className="ref-serial">{bookingId}</div>
                    <div className="ref-admit">
                      {chosen.length} {chosen.length === 1 ? 'SEAT' : 'SEATS'} · GATE B
                    </div>
                  </div>
                </div>

                <div className="ref-actions">
                  <button type="button" className="print-btn" onClick={() => window.print()}>
                    <Printer size={13} /> PRINT TICKET
                  </button>
                  <button type="button" className="book-button done-btn" onClick={resetAndClose}>
                    DONE <Check size={14} />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
