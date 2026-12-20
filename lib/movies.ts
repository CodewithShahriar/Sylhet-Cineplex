export type Movie = {
  slug: string;
  title: string;
  tagline: string;
  genre: string;
  duration: string;
  rating: string;
  format: 'IMAX' | 'Dolby Atmos' | '2D Digital';
  hall: string;
  language: string;
  accent: string;
  posterImage?: string;
  showtimes: string[];
};

export const movies: Movie[] = [
  {
    slug: 'ddlj',
    title: 'Dilwale Dulhania Le Jayenge',
    tagline: 'The timeless romance returns in remastered 4K IMAX.',
    genre: 'Romance · Drama',
    duration: '3h 09m',
    rating: 'U',
    format: 'IMAX',
    hall: 'Hall 03',
    language: 'Hindi',
    accent: '#d4a338',
    posterImage: '/images/movie-poster.jpg',
    showtimes: ['14:30', '17:15', '19:45', '22:15'],
  },
  {
    slug: 'toofan',
    title: 'Toofan',
    tagline: 'Rise of an unstoppable underworld legend.',
    genre: 'Action · Thriller',
    duration: '2h 28m',
    rating: '16+',
    format: 'Dolby Atmos',
    hall: 'Hall 01',
    language: 'Bangla',
    accent: '#e04f44',
    showtimes: ['13:00', '16:15', '19:30', '22:30'],
  },
  {
    slug: 'dune-part-two',
    title: 'Dune: Part Two',
    tagline: 'Long live the fighters. Filmed for IMAX.',
    genre: 'Sci-Fi · Epic',
    duration: '2h 46m',
    rating: 'PG-13',
    format: 'IMAX',
    hall: 'Hall 03',
    language: 'English',
    accent: '#c98548',
    showtimes: ['15:00', '18:30', '21:45'],
  },
  {
    slug: 'utshob',
    title: 'Utshob',
    tagline: 'A heartwarming celebration of family and nostalgia.',
    genre: 'Drama · Family',
    duration: '2h 12m',
    rating: 'U',
    format: '2D Digital',
    hall: 'Hall 02',
    language: 'Bangla',
    accent: '#a82b39',
    showtimes: ['13:30', '16:45', '20:00'],
  },
  {
    slug: 'avengers-doomsday',
    title: 'Avengers: Doomsday',
    tagline: 'A collision of heroes. An existential threat.',
    genre: 'Action · Sci-Fi',
    duration: '2h 30m',
    rating: 'PG-13',
    format: 'IMAX',
    hall: 'Hall 03',
    language: 'English',
    accent: '#476b35',
    posterImage: '/images/avengers-doomsday.jpg',
    showtimes: ['13:30', '16:45', '20:00', '22:30'],
  },
  {
    slug: 'godzilla-minus-zero',
    title: 'Godzilla Minus Zero',
    tagline: 'The King of the Monsters returns to the big screen.',
    genre: 'Sci-Fi · Kaiju',
    duration: 'TBA',
    rating: 'NR',
    format: 'IMAX',
    hall: 'Hall 03',
    language: 'Japanese',
    accent: '#164e78',
    posterImage: '/images/godzilla-minus-zero.jpg',
    showtimes: ['14:00', '17:30', '20:45'],
  },
  {
    slug: 'ramayana',
    title: 'Ramayana',
    tagline: 'An epic journey inspired by an ancient legend.',
    genre: 'Epic · Fantasy',
    duration: 'TBA',
    rating: 'NR',
    format: 'IMAX',
    hall: 'Hall 03',
    language: 'Hindi',
    accent: '#9a5538',
    posterImage: '/images/ramayana.jpg',
    showtimes: ['13:00', '17:00', '20:30'],
  },
  {
    slug: 'dhurandhar-the-revenge',
    title: 'Dhurandhar The Revenge',
    tagline: 'A new chapter in the action saga.',
    genre: 'Action · Thriller',
    duration: 'TBA',
    rating: 'NR',
    format: 'Dolby Atmos',
    hall: 'Hall 01',
    language: 'Hindi',
    accent: '#a82b39',
    showtimes: ['14:15', '18:00', '21:30'],
  },
  {
    slug: 'drishyam-the-conclusion',
    title: 'Drishyam: The Conclusion',
    tagline: 'One final secret. One last move to protect his family.',
    genre: 'Mystery · Thriller',
    duration: '2h 30m',
    rating: 'NR',
    format: 'Dolby Atmos',
    hall: 'Hall 01',
    language: 'Hindi',
    accent: '#176078',
    posterImage: '/images/drishyam-the-conclusion.jpg',
    showtimes: ['13:45', '17:15', '20:45'],
  },
];

export const getMovie = (slug?: string | null) =>
  movies.find((m) => m.slug === slug) ?? movies[0];
