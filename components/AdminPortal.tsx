'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Activity, Armchair, ArrowDownWideNarrow, ArrowUpDown, BarChart3, CalendarDays, Check, ChevronDown, CircleDollarSign, Clapperboard, Clock3, Download, Eye, Film, LayoutDashboard, Plus, Search, Settings2, Ticket, Trash2, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { movies } from '../lib/movies';
import { rows, seats, type Seat } from '../lib/seats';
import { createSeedStore, makeBookingId, makeShowId, occupiedSeatIds, readStore, updateStore, type Booking, type BookingStatus, type CatalogMovie, type SeatType, type Show } from '../lib/booking-store';
import { useBookingStore } from '../lib/use-booking-store';

type Tab = 'Overview' | 'Bookings' | 'Seats' | 'Customers' | 'Movies' | 'Showtimes';
const nav: { id: Tab; icon: typeof LayoutDashboard }[] = [
  { id: 'Overview', icon: LayoutDashboard }, { id: 'Bookings', icon: Ticket }, { id: 'Seats', icon: Armchair }, { id: 'Customers', icon: Users }, { id: 'Movies', icon: Film }, { id: 'Showtimes', icon: Clapperboard },
];
const money = (value: number) => `৳${value.toLocaleString('en-BD')}`;
const dateLabel = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const stampLabel = (date: string) => new Date(date).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const statusClass = (status: BookingStatus) => `admin-status ${status.toLowerCase()}`;

export default function AdminPortal() {
  const store = useBookingStore();
  const [tab, setTab] = useState<Tab>('Overview');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [sortNewest, setSortNewest] = useState(true);
  const [showId, setShowId] = useState(store.shows[0]?.id ?? '');
  const [detail, setDetail] = useState<Booking | null>(null);
  const [customerHistory, setCustomerHistory] = useState<Booking[] | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [showForm, setShowForm] = useState<'booking' | 'show' | null>(null);
  const [movieForm, setMovieForm] = useState(false);
  const [editMovie, setEditMovie] = useState<CatalogMovie | null>(null);
  const [movieDraft, setMovieDraft] = useState<CatalogMovie>({ ...movies[0], slug: '', title: '', posterImage: '', enabled: true });
  const [deleteMovie, setDeleteMovie] = useState<CatalogMovie | null>(null);
  const [deleteShow, setDeleteShow] = useState<Show | null>(null);
  const [editShow, setEditShow] = useState<Show | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [bookingShowId, setBookingShowId] = useState('');
  const [formSeats, setFormSeats] = useState<string[]>([]);
  const [showDraft, setShowDraft] = useState({ movieSlug: movies[0].slug, hall: movies[0].hall, date: '2026-11-14', time: movies[0].showtimes[0], standardPrice: 450, reclinerPrice: 750 });

  const activeBookings = store.bookings.filter((booking) => booking.status !== 'Cancelled');
  const confirmed = store.bookings.filter((booking) => booking.status === 'Confirmed');
  const cancelledCount = store.bookings.filter((booking) => booking.status === 'Cancelled').length;
  const revenue = confirmed.reduce((sum, booking) => sum + booking.total, 0);
  const enabledShows = store.shows.filter((show) => show.enabled);
  const activeSeatCount = enabledShows.reduce((sum, show) => sum + occupiedSeatIds(store, show.id).size, 0);
  const blockedCount = enabledShows.reduce((sum, show) => sum + (store.blockedSeats[show.id]?.length ?? 0), 0);
  const availableCount = Math.max(0, enabledShows.length * seats.length - activeSeatCount - blockedCount);
  const filteredBookings = useMemo(() => store.bookings.filter((booking) => {
    const haystack = `${booking.id} ${booking.customerName} ${booking.email} ${booking.phone} ${booking.movieTitle} ${booking.seatIds.join(' ')}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && (statusFilter === 'All statuses' || booking.status === statusFilter);
  }).sort((a, b) => sortNewest ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt)), [store.bookings, query, statusFilter, sortNewest]);
  const currentShow = store.shows.find((show) => show.id === showId) ?? store.shows[0];
  const currentOccupied = currentShow ? occupiedSeatIds(store, currentShow.id) : new Set<string>();
  const currentBlocked = currentShow ? new Set(store.blockedSeats[currentShow.id] ?? []) : new Set<string>();
  const seatTypes = currentShow ? store.seatTypes[currentShow.id] ?? {} : {};
  const customers = useMemo(() => {
    const grouped = new Map<string, Booking[]>();
    for (const booking of store.bookings) {
      const key = booking.email.toLowerCase();
      grouped.set(key, [...(grouped.get(key) ?? []), booking]);
    }
    return [...grouped.values()].map((history) => {
      const latest = history.reduce((a, b) => a.createdAt > b.createdAt ? a : b);
      const paid = history.filter((item) => item.status === 'Confirmed').reduce((sum, item) => sum + item.total, 0);
      return { name: latest.customerName, email: latest.email, phone: latest.phone, bookings: history.length, value: paid, latest: latest.createdAt, history };
    }).filter((customer) => `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.latest.localeCompare(a.latest));
  }, [store.bookings, query]);
  const upcomingShows = useMemo(() => [...enabledShows].sort((a, b) => {
    const aSeats = occupiedSeatIds(store, a.id).size; const bSeats = occupiedSeatIds(store, b.id).size;
    return bSeats - aSeats || `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
  }).slice(0, 5), [enabledShows, store]);

  const confirmCancel = (booking: Booking) => {
    updateStore((data) => ({ ...data, bookings: data.bookings.map((item) => item.id === booking.id ? { ...item, status: 'Cancelled' } : item) }));
    setCancelTarget(null);
    if (detail?.id === booking.id) setDetail(null);
  };
  const toggleBlock = (seatId: string) => {
    if (!currentShow || currentOccupied.has(seatId)) return;
    updateStore((data) => {
      const blocked = new Set(data.blockedSeats[currentShow.id] ?? []);
      blocked.has(seatId) ? blocked.delete(seatId) : blocked.add(seatId);
      return { ...data, blockedSeats: { ...data.blockedSeats, [currentShow.id]: [...blocked] } };
    });
  };
  const updateSeatType = (seatId: string, type: SeatType) => {
    if (!currentShow) return;
    updateStore((data) => ({ ...data, seatTypes: { ...data.seatTypes, [currentShow.id]: { ...data.seatTypes[currentShow.id], [seatId]: type } } }));
  };
  const addBooking = (show: Show, seatIds: string[], status: BookingStatus = 'Confirmed') => {
    if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim() || !seatIds.length) return;
    const data = readStore(); const occupied = occupiedSeatIds(data, show.id); const blocked = new Set(data.blockedSeats[show.id] ?? []);
    if (seatIds.some((id) => occupied.has(id) || blocked.has(id))) { window.alert('A selected seat is no longer available.'); setFormSeats([]); setSelectedSeats([]); return; }
    const baseTypes = data.seatTypes[show.id] ?? {};
    const types = Object.fromEntries(seatIds.map((id) => [id, baseTypes[id] ?? seats.find((seat) => seat.id === id)!.type])) as Record<string, SeatType>;
    const total = seatIds.reduce((sum, id) => sum + (types[id] === 'Recliner' ? show.reclinerPrice : show.standardPrice), 0);
    const booking: Booking = { id: makeBookingId(), customerName: customer.name.trim(), email: customer.email.trim(), phone: customer.phone.trim(), showId: show.id, movieSlug: show.movieSlug, movieTitle: show.movieTitle, hall: show.hall, showDate: show.date, showTime: show.time, seatIds, seatTypes: types, total, status, createdAt: new Date().toISOString() };
    updateStore((next) => ({ ...next, bookings: [...next.bookings, booking] }));
    setCustomer({ name: '', email: '', phone: '' }); setFormSeats([]); setSelectedSeats([]); setShowForm(null); setTab('Bookings');
  };
  const saveShow = () => {
    const movie = store.catalog.find((item) => item.slug === showDraft.movieSlug)!;
    const id = makeShowId(movie.slug, showDraft.hall, showDraft.date, showDraft.time);
    if (store.shows.some((item) => item.id === id && item.id !== editShow?.id)) { window.alert('A show already exists at this date and time.'); return; }
    updateStore((data) => {
      const draft: Show = { id, movieSlug: movie.slug, movieTitle: movie.title, hall: showDraft.hall, date: showDraft.date, time: showDraft.time, standardPrice: Number(showDraft.standardPrice), reclinerPrice: Number(showDraft.reclinerPrice), enabled: editShow?.id === id ? editShow.enabled : true };
      if (editShow && editShow.id !== id) {
        const bookings = data.bookings.map((booking) => booking.showId === editShow.id ? { ...booking, showId: id, movieSlug: movie.slug, movieTitle: movie.title, hall: draft.hall, showDate: draft.date, showTime: draft.time } : booking);
        const blockedSeats = { ...data.blockedSeats, [id]: data.blockedSeats[editShow.id] ?? [] };
        const seatTypes = { ...data.seatTypes, [id]: data.seatTypes[editShow.id] ?? {} };
        delete blockedSeats[editShow.id]; delete seatTypes[editShow.id];
        return { ...data, bookings, blockedSeats, seatTypes, shows: data.shows.map((item) => item.id === editShow.id ? draft : item) };
      }
      return { ...data, shows: editShow ? data.shows.map((item) => item.id === editShow.id ? draft : item) : data.shows.some((item) => item.id === id) ? data.shows.map((item) => item.id === id ? { ...item, ...draft } : item) : [...data.shows, draft] };
    });
    setShowForm(null); setEditShow(null);
  };
  const saveMovie = () => {
    const slug = editMovie?.slug ?? movieDraft.title.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!slug || !movieDraft.title.trim()) return;
    if (!editMovie && store.catalog.some((movie) => movie.slug === slug)) { window.alert('A movie with this title already exists.'); return; }
    updateStore((data) => ({
      ...data,
      catalog: editMovie ? data.catalog.map((movie) => movie.slug === editMovie.slug ? { ...movieDraft, slug, title: movieDraft.title.trim() } : movie) : [...data.catalog, { ...movieDraft, slug, title: movieDraft.title.trim() }],
      shows: editMovie ? data.shows.map((show) => show.movieSlug === editMovie.slug ? { ...show, movieTitle: movieDraft.title.trim() } : show) : data.shows,
    }));
    setMovieForm(false); setEditMovie(null);
  };
  const removeMovie = (movie: CatalogMovie) => {
    const related = store.shows.filter((show) => show.movieSlug === movie.slug);
    if (related.some((show) => store.bookings.some((booking) => booking.showId === show.id && booking.status !== 'Cancelled'))) { window.alert('This movie has active bookings. Cancel those bookings first.'); return; }
    updateStore((data) => ({ ...data, catalog: data.catalog.filter((item) => item.slug !== movie.slug), shows: data.shows.filter((show) => show.movieSlug !== movie.slug) }));
    setDeleteMovie(null);
  };

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/"><img src="/images/sylhet-cineplex-mark.svg" alt=""/><span>SYLHET <i>CINEPLEX</i><small>ADMIN PORTAL</small></span></Link>
      <div className="admin-side-label">MANAGEMENT</div>
      <nav>{nav.map(({ id, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={tab === id ? 'active' : ''}><Icon size={16}/>{id}{id === 'Bookings' && <span>{store.bookings.length}</span>}</button>)}</nav>
      <div className="admin-sidebar-bottom"><span className="admin-live"><i/> DEMO DATA · LIVE SYNC</span><button onClick={() => setResetOpen(true)}><Trash2 size={14}/> Reset demo data</button><Link href="/">← Back to cinema</Link></div>
    </aside>

    <section className="admin-main">
      <header className="admin-topbar"><div className="admin-mobile-brand">SYLHET <i>CINEPLEX</i></div><div className="admin-top-meta"><span className="admin-live"><i/> DEMO MODE</span><span className="admin-avatar">SC</span><span>Administrator</span></div></header>
      <div className="admin-content">
        <div className="admin-page-heading"><div><span className="admin-eyebrow">SYLHET CINEPLEX / {tab.toUpperCase()}</span><h1>{tab === 'Overview' ? <>Good evening, <em>Admin.</em></> : tab}</h1><p>{tab === 'Overview' ? 'Here’s what’s happening across your cinema today.' : `Manage your ${tab.toLowerCase()} and keep every show running smoothly.`}</p></div><button className="admin-primary" onClick={() => { setCustomer({ name: '', email: '', phone: '' }); setBookingShowId(store.shows.find((show) => show.enabled)?.id ?? ''); setShowForm('booking'); }}><Plus size={15}/> New booking</button></div>

        {tab === 'Overview' && <>
          <div className="admin-metric-grid">
            <Metric icon={Ticket} label="TOTAL BOOKINGS" value={store.bookings.length} note={`${store.bookings.filter((item) => item.status === 'Pending').length} awaiting payment`} />
            <Metric icon={Check} label="CONFIRMED BOOKINGS" value={confirmed.length} note="Active paid bookings" />
            <Metric icon={X} label="CANCELLED BOOKINGS" value={cancelledCount} note="Kept in booking history" />
            <Metric icon={Armchair} label="AVAILABLE SEATS" value={availableCount.toLocaleString('en-BD')} note={`Across ${enabledShows.length} enabled shows`} />
            <Metric icon={Users} label="OCCUPIED SEATS" value={activeSeatCount} note={`${blockedCount} seats blocked`} />
            <Metric icon={CircleDollarSign} label="BOOKING REVENUE" value={money(revenue)} note="Confirmed bookings only" />
          </div>
          <div className="admin-overview-grid">
            <section className="admin-panel admin-recent-panel"><PanelTitle title="Recent bookings" caption="LATEST ACTIVITY" action={<button className="admin-text-action" onClick={() => setTab('Bookings')}>View all →</button>}/><div className="admin-recent-list">{[...store.bookings].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,6).map((booking) => <button key={booking.id} className="admin-recent-row" onClick={() => setDetail(booking)}><span className="admin-person-dot">{booking.customerName.split(' ').map((part)=>part[0]).slice(0,2).join('')}</span><span className="admin-recent-info"><strong>{booking.customerName}</strong><small>{booking.movieTitle} · {booking.seatIds.join(', ')}</small></span><span className="admin-recent-right"><b>{money(booking.total)}</b><small className={statusClass(booking.status)}>{booking.status}</small></span></button>)}</div></section>
            <section className="admin-panel"><PanelTitle title="Upcoming shows" caption="LIVE OCCUPANCY"/><div className="admin-show-occupancy">{upcomingShows.map((show) => { const occupied = occupiedSeatIds(store, show.id).size; const blocked = store.blockedSeats[show.id]?.length ?? 0; const percent = Math.round(occupied / seats.length * 100); return <div className="admin-occupancy-row" key={show.id}><div className="admin-occ-top"><span><strong>{show.movieTitle}</strong><small>{dateLabel(show.date)} · {show.time} · {show.hall}</small></span><b>{percent}%</b></div><div className="admin-progress"><i style={{width:`${percent}%`}}/></div><small className="admin-occ-caption">{occupied} occupied · {seats.length - occupied - blocked} available · {blocked} blocked</small></div>; })}</div></section>
          </div>
          <section className="admin-panel admin-activity-panel"><PanelTitle title="Booking activity" caption="RECENT TRANSACTIONS"/><div className="admin-table-wrap"><BookingTable bookings={[...store.bookings].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,7)} onOpen={setDetail} onCancel={setCancelTarget}/></div></section>
        </>}

        {tab === 'Bookings' && <section className="admin-panel"><div className="admin-list-toolbar"><div className="admin-search"><Search size={15}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search booking, customer, movie or seat"/></div><select value={statusFilter} onChange={(event)=>setStatusFilter(event.target.value)}><option>All statuses</option><option>Confirmed</option><option>Pending</option><option>Cancelled</option></select><button className="admin-quiet-button" onClick={()=>setSortNewest((value)=>!value)}><ArrowUpDown size={14}/> {sortNewest?'Newest first':'Oldest first'}</button></div><div className="admin-table-wrap"><BookingTable bookings={filteredBookings} onOpen={setDetail} onCancel={setCancelTarget}/></div>{!filteredBookings.length&&<EmptyState text="No bookings match this search."/>}</section>}

        {tab === 'Seats' && <section className="admin-panel admin-seat-panel"><div className="admin-seat-head"><div><PanelTitle title="Seat management" caption="9 ROWS · 126 SEATS"/><p>Choose a show to manage its seat inventory. Booked seats remain linked to their booking history.</p></div><select value={showId} onChange={(event)=>{setShowId(event.target.value);setSelectedSeats([]);}}>{store.shows.map((show)=><option key={show.id} value={show.id}>{show.movieTitle} · {dateLabel(show.date)} · {show.time} · {show.hall}</option>)}</select></div>{currentShow&&<><div className="admin-seat-toolbar"><div className="admin-seat-legend"><span><i className="admin-key available"/>Available</span><span><i className="admin-key booked"/>Booked</span><span><i className="admin-key blocked"/>Blocked</span><span><i className="admin-key recliner"/>Recliner</span></div><button className="admin-quiet-button" onClick={()=>setSelectedSeats([])}>Clear selection</button></div><div className="admin-seat-screen"><i/> SCREEN <i/></div><div className="admin-seat-map">{rows.map((row,rowIndex)=><div className="admin-seat-row" key={row}><span>{row}</span><div>{seats.filter((seat)=>seat.row===rowIndex).map((seat)=>{const occupied=currentOccupied.has(seat.id);const blocked=currentBlocked.has(seat.id);const recliner=(seatTypes[seat.id]??seat.type)==='Recliner';const selected=selectedSeats.includes(seat.id);return <button key={seat.id} className={`admin-seat ${occupied?'booked':blocked?'blocked':selected?'selected':recliner?'recliner':'available'}`} title={`${seat.id} · ${occupied?'Booked':blocked?'Blocked':recliner?'Recliner':'Standard'}`} onClick={()=>{if(occupied){const booking=store.bookings.find((item)=>item.showId===currentShow.id&&item.status!=='Cancelled'&&item.seatIds.includes(seat.id));if(booking)setDetail(booking);}else if(blocked)toggleBlock(seat.id);else setSelectedSeats((old)=>old.includes(seat.id)?old.filter((item)=>item!==seat.id):[...old,seat.id]);}}>{seat.id.slice(1)}</button>;})}</div><span>{row}</span></div>)}</div><div className="admin-seat-actions"><span>{selectedSeats.length} available seat{selectedSeats.length===1?'':'s'} selected <small> · click booked for details · click blocked to release</small></span><div>{selectedSeats.length>0&&<button className="admin-quiet-button" onClick={()=>{updateStore((data)=>({...data,blockedSeats:{...data.blockedSeats,[currentShow.id]:[...new Set([...(data.blockedSeats[currentShow.id]??[]),...selectedSeats])]} }));setSelectedSeats([]);}}>Block selected</button>}<button className="admin-primary" disabled={!selectedSeats.length||!currentShow.enabled} onClick={()=>{setBookingShowId(currentShow.id);setFormSeats(selectedSeats);setSelectedSeats([]);setCustomer({name:'',email:'',phone:''});setShowForm('booking');}}>Book selected seats</button></div></div><div className="admin-seat-type-list"><span>SEAT TYPE ADJUSTMENTS</span>{selectedSeats.map((seatId)=><label key={seatId}>{seatId}<select value={seatTypes[seatId]??seats.find((seat)=>seat.id===seatId)?.type} onChange={(event)=>updateSeatType(seatId,event.target.value as SeatType)}><option>Standard</option><option>Recliner</option></select></label>)}</div></>}</section>}

        {tab === 'Customers' && <section className="admin-panel"><div className="admin-list-toolbar"><div className="admin-search"><Search size={15}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search customer, email or phone"/></div><span className="admin-count-label">{customers.length} CUSTOMERS</span></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Phone</th><th>Bookings</th><th>Booking value</th><th>Latest booking</th><th/></tr></thead><tbody>{customers.map((person)=><tr key={person.email}><td><strong>{person.name}</strong><small>{person.email}</small></td><td>{person.phone}</td><td>{person.bookings}</td><td>{money(person.value)}</td><td>{stampLabel(person.latest)}</td><td><button className="admin-icon-button" title="View booking history" onClick={()=>setCustomerHistory(person.history)}><Eye size={15}/></button></td></tr>)}</tbody></table></div>{!customers.length&&<EmptyState text="No customers found."/>}</section>}

        {tab === 'Movies' && <section className="admin-panel"><div className="admin-list-toolbar"><div className="admin-search"><Search size={15}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search movie title or genre"/></div><button className="admin-primary" onClick={()=>{setEditMovie(null);setMovieDraft({...movies[0],slug:'',title:'',tagline:'',genre:'',duration:'',rating:'NR',posterImage:'',enabled:true});setMovieForm(true);}}><Plus size={14}/> Add movie</button></div><div className="admin-movie-list">{store.catalog.filter((movie)=>`${movie.title} ${movie.genre}`.toLowerCase().includes(query.toLowerCase())).map((movie)=>{const movieShows=store.shows.filter((show)=>show.movieSlug===movie.slug);return <article className="admin-movie-row" key={movie.slug}><div className="admin-movie-poster">{movie.posterImage?<img src={movie.posterImage} alt=""/>:<Film size={22}/>}</div><div className="admin-movie-info"><strong>{movie.title}</strong><small>{movie.genre} · {movie.duration} · {movie.format}</small><small>{movieShows.length} showtimes · {movieShows.reduce((count,show)=>count+store.bookings.filter((booking)=>booking.showId===show.id).length,0)} bookings</small></div><button className={`admin-switch ${movie.enabled?'on':''}`} onClick={()=>updateStore((data)=>({...data,catalog:data.catalog.map((item)=>item.slug===movie.slug?{...item,enabled:!item.enabled}:item)}))}>{movie.enabled?'Now showing':'Hidden'}</button><button className="admin-icon-button" title="Edit movie" onClick={()=>{setEditMovie(movie);setMovieDraft({...movie});setMovieForm(true);}}><Settings2 size={15}/></button><button className="admin-icon-button danger" title="Delete movie" onClick={()=>setDeleteMovie(movie)}><Trash2 size={15}/></button></article>;})}{!store.catalog.length&&<EmptyState text="No movies added yet."/>}</div></section>}

        {tab === 'Showtimes' && <section className="admin-panel"><div className="admin-list-toolbar"><div className="admin-search"><Search size={15}/><input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search movies, halls or showtimes"/></div><button className="admin-primary" onClick={()=>{const movie=store.catalog[0];if(!movie)return;setEditShow(null);setShowDraft({movieSlug:movie.slug,hall:movie.hall,date:'2026-12-20',time:movie.showtimes[0]??'19:00',standardPrice:450,reclinerPrice:750});setShowForm('show');}}><Plus size={14}/> Add showtime</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Movie / show</th><th>Hall</th><th>Seat prices</th><th>Bookings</th><th>Occupancy</th><th>Status</th><th/></tr></thead><tbody>{store.shows.filter((show)=>`${show.movieTitle} ${show.hall} ${show.time} ${show.date}`.toLowerCase().includes(query.toLowerCase())).map((show)=>{const count=store.bookings.filter((booking)=>booking.showId===show.id&&booking.status!=='Cancelled').reduce((sum,booking)=>sum+booking.seatIds.length,0);return <tr key={show.id}><td><strong>{show.movieTitle}</strong><small>{dateLabel(show.date)} · {show.time}</small></td><td>{show.hall}</td><td>{money(show.standardPrice)} / {money(show.reclinerPrice)}</td><td>{store.bookings.filter((booking)=>booking.showId===show.id).length}</td><td>{count} / 126</td><td><button className={`admin-switch ${show.enabled?'on':''}`} onClick={()=>updateStore((data)=>({...data,shows:data.shows.map((item)=>item.id===show.id?{...item,enabled:!item.enabled}:item)}))}>{show.enabled?'Enabled':'Disabled'}</button></td><td><button className="admin-icon-button" title="Edit showtime" onClick={()=>{setEditShow(show);setShowDraft({movieSlug:show.movieSlug,hall:show.hall,date:show.date,time:show.time,standardPrice:show.standardPrice,reclinerPrice:show.reclinerPrice});setShowForm('show');}}><Settings2 size={15}/></button><button className="admin-icon-button danger" title="Delete showtime" onClick={()=>setDeleteShow(show)}><Trash2 size={15}/></button></td></tr>;})}</tbody></table></div></section>}
      </div>
    </section>

    {detail&&<Dialog onClose={()=>setDetail(null)} title="Booking details" eyebrow={detail.id}><div className="admin-detail-summary"><div><span>BOOKING STATUS</span><b className={statusClass(detail.status)}>{detail.status}</b></div><strong>{money(detail.total)}</strong></div><div className="admin-detail-grid"><Detail label="CUSTOMER" value={detail.customerName}/><Detail label="EMAIL" value={detail.email}/><Detail label="PHONE" value={detail.phone}/><Detail label="MOVIE" value={detail.movieTitle}/><Detail label="SHOW" value={`${detail.hall} · ${dateLabel(detail.showDate)} · ${detail.showTime}`}/><Detail label="BOOKED ON" value={stampLabel(detail.createdAt)}/></div><div className="admin-detail-seats"><span>SELECTED SEATS</span>{detail.seatIds.map((id)=><div key={id}><b>{id}</b><span>{detail.seatTypes[id]}</span><strong>{money(detail.seatTypes[id]==='Recliner'?store.shows.find((show)=>show.id===detail.showId)?.reclinerPrice??750:store.shows.find((show)=>show.id===detail.showId)?.standardPrice??450)}</strong></div>)}</div>{detail.status!=='Cancelled'&&<button className="admin-danger" onClick={()=>setCancelTarget(detail)}>Cancel booking</button>}</Dialog>}
    {customerHistory&&<Dialog onClose={()=>setCustomerHistory(null)} title={`${customerHistory[0]?.customerName ?? 'Customer'} · Booking history`} eyebrow={customerHistory[0]?.email ?? ''}><div className="admin-table-wrap"><BookingTable bookings={[...customerHistory].sort((a,b)=>b.createdAt.localeCompare(a.createdAt))} onOpen={(booking)=>{setCustomerHistory(null);setDetail(booking);}} onCancel={(booking)=>{setCustomerHistory(null);setCancelTarget(booking);}}/></div></Dialog>}
    {cancelTarget&&<Dialog onClose={()=>setCancelTarget(null)} title="Cancel this booking?" eyebrow={cancelTarget.id}><p className="admin-dialog-copy">This will release {cancelTarget.seatIds.join(', ')} for {cancelTarget.movieTitle}. The booking will stay in history as cancelled.</p><div className="admin-dialog-actions"><button className="admin-quiet-button" onClick={()=>setCancelTarget(null)}>Keep booking</button><button className="admin-danger" onClick={()=>confirmCancel(cancelTarget)}>Confirm cancellation</button></div></Dialog>}
    {deleteMovie&&<Dialog onClose={()=>setDeleteMovie(null)} title="Delete this movie?" eyebrow="MOVIE CATALOG"><p className="admin-dialog-copy">{deleteMovie.title} and its showtimes will be removed from the public cinema. Movies with active bookings must be cancelled before deletion.</p><div className="admin-dialog-actions"><button className="admin-quiet-button" onClick={()=>setDeleteMovie(null)}>Keep movie</button><button className="admin-danger" onClick={()=>removeMovie(deleteMovie)}>Delete movie</button></div></Dialog>}
    {deleteShow&&<Dialog onClose={()=>setDeleteShow(null)} title="Delete this showtime?" eyebrow={deleteShow.movieTitle}><p className="admin-dialog-copy">This showtime and its seat inventory will be removed. Active bookings must be cancelled first.</p><div className="admin-dialog-actions"><button className="admin-quiet-button" onClick={()=>setDeleteShow(null)}>Keep showtime</button><button className="admin-danger" onClick={()=>{if(store.bookings.some((booking)=>booking.showId===deleteShow.id&&booking.status!=='Cancelled'))window.alert('Cancel active bookings before deleting this showtime.');else updateStore((data)=>({...data,shows:data.shows.filter((show)=>show.id!==deleteShow.id),blockedSeats:Object.fromEntries(Object.entries(data.blockedSeats).filter(([id])=>id!==deleteShow.id)),seatTypes:Object.fromEntries(Object.entries(data.seatTypes).filter(([id])=>id!==deleteShow.id))}));setDeleteShow(null);}}>Delete showtime</button></div></Dialog>}
    {resetOpen&&<Dialog onClose={()=>setResetOpen(false)} title="Reset demo data?" eyebrow="RESTORE INITIAL STATE"><p className="admin-dialog-copy">All admin edits and new bookings will be replaced with the original sample data.</p><div className="admin-dialog-actions"><button className="admin-quiet-button" onClick={()=>setResetOpen(false)}>Keep current data</button><button className="admin-danger" onClick={()=>{updateStore(()=>createSeedStore());setResetOpen(false);setQuery('');setStatusFilter('All statuses');}}>Reset demo data</button></div></Dialog>}
    {showForm==='booking'&&<Dialog onClose={()=>setShowForm(null)} title="Create a booking" eyebrow="ADMIN BOOKING"><div className="admin-form"><label>Show<select value={bookingShowId} onChange={(event)=>{setBookingShowId(event.target.value);setFormSeats([]);}}>{store.shows.filter((show)=>show.enabled).map((show)=><option value={show.id} key={show.id}>{show.movieTitle} · {dateLabel(show.date)} · {show.time} · {show.hall}</option>)}</select></label><div className="admin-form-row"><label>Customer name<input value={customer.name} onChange={(event)=>setCustomer({...customer,name:event.target.value})}/></label><label>Phone<input value={customer.phone} onChange={(event)=>setCustomer({...customer,phone:event.target.value})}/></label></div><label>Email<input type="email" value={customer.email} onChange={(event)=>setCustomer({...customer,email:event.target.value})}/></label><label>Available seats</label><div className="admin-form-seat-picks">{seats.map((seat)=>{const occupied=occupiedSeatIds(store,bookingShowId).has(seat.id);const blocked=(store.blockedSeats[bookingShowId]??[]).includes(seat.id);const selected=formSeats.includes(seat.id);return <button type="button" key={seat.id} disabled={occupied||blocked} className={`${selected?'selected':''} ${blocked?'blocked':''}`} onClick={()=>setFormSeats((old)=>old.includes(seat.id)?old.filter((id)=>id!==seat.id):[...old,seat.id])}>{seat.id}</button>;})}</div><div className="admin-form-foot"><span>{formSeats.length} seat{formSeats.length===1?'':'s'} selected</span><button className="admin-primary" disabled={!customer.name.trim()||!customer.email.trim()||!customer.phone.trim()||!formSeats.length} onClick={()=>{const show=store.shows.find((item)=>item.id===bookingShowId);if(show)addBooking(show,formSeats);}}>Create booking</button></div></div></Dialog>}
    {showForm==='show'&&<Dialog onClose={()=>{setShowForm(null);setEditShow(null);}} title={editShow?'Edit showtime':'Add a showtime'} eyebrow="SHOWTIME MANAGEMENT"><div className="admin-form"><label>Movie<select value={showDraft.movieSlug} onChange={(event)=>setShowDraft({...showDraft,movieSlug:event.target.value,hall:store.catalog.find((movie)=>movie.slug===event.target.value)!.hall})}>{store.catalog.map((movie)=><option key={movie.slug} value={movie.slug}>{movie.title}</option>)}</select></label><div className="admin-form-row"><label>Hall<input value={showDraft.hall} onChange={(event)=>setShowDraft({...showDraft,hall:event.target.value})}/></label><label>Show date<input type="date" value={showDraft.date} onChange={(event)=>setShowDraft({...showDraft,date:event.target.value})}/></label></div><label>Show time<input type="time" value={showDraft.time} onChange={(event)=>setShowDraft({...showDraft,time:event.target.value})}/></label><div className="admin-form-row"><label>Standard price (BDT)<input type="number" min="0" value={showDraft.standardPrice} onChange={(event)=>setShowDraft({...showDraft,standardPrice:Number(event.target.value)})}/></label><label>Recliner price (BDT)<input type="number" min="0" value={showDraft.reclinerPrice} onChange={(event)=>setShowDraft({...showDraft,reclinerPrice:Number(event.target.value)})}/></label></div><div className="admin-form-foot"><span>Changes sync to public seat booking.</span><button className="admin-primary" onClick={saveShow}>{editShow?'Save changes':'Create showtime'}</button></div></div></Dialog>}
    {movieForm&&<Dialog onClose={()=>{setMovieForm(false);setEditMovie(null);}} title={editMovie?'Edit movie':'Add a movie'} eyebrow="NOW SHOWING CATALOG"><div className="admin-form"><label>Movie title<input value={movieDraft.title} onChange={(event)=>setMovieDraft({...movieDraft,title:event.target.value})} placeholder="Movie title"/></label><label>Tagline<input value={movieDraft.tagline} onChange={(event)=>setMovieDraft({...movieDraft,tagline:event.target.value})} placeholder="Short line for the movie card"/></label><div className="admin-form-row"><label>Genre<input value={movieDraft.genre} onChange={(event)=>setMovieDraft({...movieDraft,genre:event.target.value})}/></label><label>Duration<input value={movieDraft.duration} onChange={(event)=>setMovieDraft({...movieDraft,duration:event.target.value})} placeholder="2h 10m"/></label></div><div className="admin-form-row"><label>Rating<input value={movieDraft.rating} onChange={(event)=>setMovieDraft({...movieDraft,rating:event.target.value})}/></label><label>Format<select value={movieDraft.format} onChange={(event)=>setMovieDraft({...movieDraft,format:event.target.value as CatalogMovie['format']})}><option>IMAX</option><option>Dolby Atmos</option><option>2D Digital</option></select></label></div><div className="admin-form-row"><label>Default hall<input value={movieDraft.hall} onChange={(event)=>setMovieDraft({...movieDraft,hall:event.target.value})}/></label><label>Language<input value={movieDraft.language} onChange={(event)=>setMovieDraft({...movieDraft,language:event.target.value})}/></label></div><label>Accent colour<input type="color" value={movieDraft.accent} onChange={(event)=>setMovieDraft({...movieDraft,accent:event.target.value})}/></label><label>Movie poster image<input type="file" accept="image/*" onChange={async(event)=>{const file=event.target.files?.[0];if(file)try{setMovieDraft({...movieDraft,posterImage:await imageToDataUrl(file)});}catch{window.alert('Could not read that image. Please choose another file.');}}}/></label>{movieDraft.posterImage&&<div className="admin-movie-preview"><img src={movieDraft.posterImage} alt="Poster preview"/></div>}<div className="admin-form-foot"><span>Poster is saved in this browser for the demo.</span><button className="admin-primary" disabled={!movieDraft.title.trim()} onClick={saveMovie}>{editMovie?'Save movie':'Add movie'}</button></div></div></Dialog>}
  </main>;
}

function Metric({icon:Icon,label,value,note}:{icon:typeof Ticket;label:string;value:string|number;note:string}){return <div className="admin-metric"><span className="admin-metric-icon"><Icon size={17}/></span><span className="admin-metric-label">{label}</span><strong>{value}</strong><small>{note}</small></div>}
function PanelTitle({title,caption,action}:{title:string;caption:string;action?:React.ReactNode}){return <div className="admin-panel-title"><div><span>{caption}</span><h2>{title}</h2></div>{action}</div>}
function EmptyState({text}:{text:string}){return <div className="admin-empty">{text}</div>}
function imageToDataUrl(file:File):Promise<string>{return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Image read failed'));reader.onload=()=>{const image=new Image();image.onerror=()=>reject(new Error('Image decode failed'));image.onload=()=>{const canvas=document.createElement('canvas');const scale=Math.min(1,1000/image.width,1400/image.height);canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);const context=canvas.getContext('2d');if(!context){reject(new Error('Canvas unavailable'));return;}context.drawImage(image,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.82));};image.src=String(reader.result);};reader.readAsDataURL(file);});}
function Detail({label,value}:{label:string;value:string}){return <div><span>{label}</span><strong>{value}</strong></div>}
function Dialog({children,onClose,title,eyebrow}:{children:React.ReactNode;onClose:()=>void;title:string;eyebrow:string}){return <div className="admin-modal-backdrop" onMouseDown={(event)=>event.target===event.currentTarget&&onClose()}><motion.div className="admin-dialog" initial={{opacity:0,y:14,scale:.98}} animate={{opacity:1,y:0,scale:1}}><button className="admin-dialog-close" onClick={onClose}><X size={17}/></button><span className="admin-eyebrow">{eyebrow}</span><h2>{title}</h2>{children}</motion.div></div>}
function BookingTable({bookings,onOpen,onCancel}:{bookings:Booking[];onOpen:(booking:Booking)=>void;onCancel:(booking:Booking)=>void}){return <table className="admin-table"><thead><tr><th>Booking</th><th>Customer</th><th>Movie / show</th><th>Seats</th><th>Total</th><th>Status</th><th/></tr></thead><tbody>{bookings.map((booking)=><tr key={booking.id}><td><strong>{booking.id}</strong><small>{stampLabel(booking.createdAt)}</small></td><td><strong>{booking.customerName}</strong><small>{booking.email}</small><small>{booking.phone}</small></td><td><strong>{booking.movieTitle}</strong><small>{booking.hall} · {dateLabel(booking.showDate)} · {booking.showTime}</small></td><td><div className="admin-seat-chips">{booking.seatIds.map((seatId)=><span key={seatId}>{seatId}</span>)}</div></td><td><strong>{money(booking.total)}</strong><small>{booking.seatIds.length} seat{booking.seatIds.length===1?'':'s'}</small></td><td><span className={statusClass(booking.status)}>{booking.status}</span></td><td><button className="admin-icon-button" onClick={()=>onOpen(booking)} aria-label={`View ${booking.id}`}><Eye size={15}/></button>{booking.status!=='Cancelled'&&<button className="admin-icon-button danger" onClick={()=>onCancel(booking)} aria-label={`Cancel ${booking.id}`}><X size={15}/></button>}</td></tr>)}</tbody></table>}
