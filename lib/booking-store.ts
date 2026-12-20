import { movies, type Movie } from './movies';
import { rows, seats, type Seat } from './seats';

export type BookingStatus = 'Confirmed' | 'Pending' | 'Cancelled';
export type SeatType = Seat['type'];
export type Show = {
  id: string; movieSlug: string; movieTitle: string; hall: string; date: string; time: string;
  standardPrice: number; reclinerPrice: number; enabled: boolean;
};
export type Booking = {
  id: string; customerName: string; email: string; phone: string; showId: string;
  movieSlug: string; movieTitle: string; hall: string; showDate: string; showTime: string;
  seatIds: string[]; seatTypes: Record<string, SeatType>; total: number; status: BookingStatus; createdAt: string;
};
export type CatalogMovie = Movie & { enabled: boolean };
export type StoreData = { version: 1; bookings: Booking[]; blockedSeats: Record<string, string[]>; seatTypes: Record<string, Record<string, SeatType>>; shows: Show[]; catalog: CatalogMovie[] };
export const STORE_KEY = 'sylhet-cineplex-demo-store-v1';
export const DEMO_DATES = ['2026-12-20', '2026-12-21', '2026-12-22'];
export const STORE_EVENT = 'sylhet-cineplex-store-updated';
export const makeShowId = (movieSlug: string, hall: string, date: string, time: string) => `${movieSlug}__${hall.replaceAll(' ', '')}__${date}__${time}`;
const now = '2026-12-19T18:30:00.000Z';

export function makeDefaultShows(): Show[] {
  return movies.flatMap((movie) => DEMO_DATES.flatMap((date) => movie.showtimes.map((time) => ({
    id: makeShowId(movie.slug, movie.hall, date, time), movieSlug: movie.slug, movieTitle: movie.title,
    hall: movie.hall, date, time, standardPrice: 450, reclinerPrice: 750, enabled: true,
  }))));
}

function booking(show: Show, id: string, name: string, email: string, phone: string, ids: string[], status: BookingStatus, daysAgo: number): Booking {
  const seatTypes = Object.fromEntries(ids.map((seatId) => [seatId, seats.find((seat) => seat.id === seatId)?.type ?? 'Standard'])) as Record<string, SeatType>;
  return { id, customerName: name, email, phone, showId: show.id, movieSlug: show.movieSlug, movieTitle: show.movieTitle,
    hall: show.hall, showDate: show.date, showTime: show.time, seatIds: ids, seatTypes,
    total: ids.reduce((sum, seatId) => sum + (seatTypes[seatId] === 'Recliner' ? show.reclinerPrice : show.standardPrice), 0),
    status, createdAt: new Date(Date.parse(now) - daysAgo * 86400000).toISOString() };
}

export function createSeedStore(): StoreData {
  const shows = makeDefaultShows();
  const get = (movie: string, time: string, day = 0) => shows.find((show) => show.movieSlug === movie && show.time === time && show.date === DEMO_DATES[day])!;
  const bookings = [
    booking(get('ddlj', '14:30'), 'SCX-482190', 'Nusrat Jahan', 'nusrat.jahan@email.com', '+880 1712-345678', ['A2','A7','A8','A13'], 'Confirmed', 1),
    booking(get('ddlj', '14:30'), 'SCX-482191', 'Fahim Ahmed', 'fahim.ahmed@email.com', '+880 1811-246810', ['B1','B5','B6','B11'], 'Confirmed', 1),
    booking(get('ddlj', '14:30'), 'SCX-482192', 'Samira Chowdhury', 'samira.c@email.com', '+880 1912-567890', ['C3','C4','C10','C14'], 'Pending', 0),
    booking(get('ddlj', '14:30'), 'SCX-482193', 'Rafi Hasan', 'rafi.hasan@email.com', '+880 1610-987654', ['D2','D9','D10','E1','E6','E7','E12','F3','F11','G4','G5','G13','H2','H8','H9','I1','I7','I14'], 'Confirmed', 2),
    booking(get('toofan', '19:30'), 'SCX-482194', 'Maliha Rahman', 'maliha.r@email.com', '+880 1711-223344', ['F6','F7'], 'Confirmed', 0),
    booking(get('toofan', '19:30'), 'SCX-482195', 'Arman Kabir', 'arman.k@email.com', '+880 1819-330022', ['G6'], 'Cancelled', 3),
    booking(get('utshob', '20:00'), 'SCX-482196', 'Tania Sultana', 'tania.s@email.com', '+880 1911-112233', ['E5','E8'], 'Confirmed', 1),
    booking(get('avengers-doomsday', '20:00'), 'SCX-482197', 'Imran Hossain', 'imran.h@email.com', '+880 1715-667788', ['H5','H6','H7'], 'Pending', 0),
    booking(get('godzilla-minus-zero', '17:30'), 'SCX-482198', 'Sadia Islam', 'sadia.islam@email.com', '+880 1815-456789', ['C7','C8'], 'Confirmed', 2),
    booking(get('ramayana', '20:30'), 'SCX-482199', 'Tanvir Alam', 'tanvir.a@email.com', '+880 1915-345612', ['D6','D7'], 'Cancelled', 5),
    booking(get('dhurandhar-the-revenge', '18:00'), 'SCX-482200', 'Mim Akter', 'mim.akter@email.com', '+880 1611-234567', ['I5'], 'Confirmed', 0),
    booking(get('drishyam-the-conclusion', '20:45'), 'SCX-482201', 'Sakib Mahmud', 'sakib.m@email.com', '+880 1716-778899', ['F5','F8','F9'], 'Cancelled', 4),
  ];
  return { version: 1, bookings, blockedSeats: {}, seatTypes: {}, shows, catalog: movies.map((movie) => ({ ...movie, enabled: true })) };
}

export function readStore(): StoreData {
  if (typeof window === 'undefined') return createSeedStore();
  const raw = window.localStorage.getItem(STORE_KEY);
  if (!raw) { const seeded = createSeedStore(); window.localStorage.setItem(STORE_KEY, JSON.stringify(seeded)); return seeded; }
  try {
    const value = JSON.parse(raw) as StoreData;
    if (value.version !== 1 || !Array.isArray(value.bookings) || !Array.isArray(value.shows)) throw new Error('Invalid demo store');
    return { ...value, blockedSeats: value.blockedSeats ?? {}, seatTypes: value.seatTypes ?? {}, catalog: value.catalog ?? movies.map((movie) => ({ ...movie, enabled: true })) };
  } catch { const seeded = createSeedStore(); window.localStorage.setItem(STORE_KEY, JSON.stringify(seeded)); return seeded; }
}

export function writeStore(data: StoreData) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(STORE_EVENT));
}
export function updateStore(update: (current: StoreData) => StoreData) { writeStore(update(readStore())); }
export function subscribeStore(onChange: () => void) {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(STORE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => { window.removeEventListener(STORE_EVENT, onChange); window.removeEventListener('storage', onChange); };
}
export function occupiedSeatIds(data: StoreData, showId: string) {
  return new Set(data.bookings.filter((item) => item.showId === showId && item.status !== 'Cancelled').flatMap((item) => item.seatIds));
}
export function showSeat(data: StoreData, showId: string, id: string): Seat {
  const base = seats.find((seat) => seat.id === id)!;
  return { ...base, taken: occupiedSeatIds(data, showId).has(id), type: data.seatTypes[showId]?.[id] ?? base.type };
}
export function availableSeatIds(data: StoreData, showId: string) {
  const occupied = occupiedSeatIds(data, showId); const blocked = new Set(data.blockedSeats[showId] ?? []);
  return rows.flatMap((row) => seats.filter((seat) => seat.id.startsWith(row) && !occupied.has(seat.id) && !blocked.has(seat.id)).map((seat) => seat.id));
}
export function makeBookingId() { return `SCX-${Math.floor(100000 + Math.random() * 900000)}`; }
