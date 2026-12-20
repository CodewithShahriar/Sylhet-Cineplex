<div align="center">

<img src="./public/images/sylhet-cineplex-logo.png" alt="Sylhet Cineplex Logo" width="84" />

# Sylhet Cineplex

**An immersive 3D cinema seat-preview & ticket booking experience for Sylhet's premier IMAX & Dolby Atmos theater.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React Three Fiber](https://img.shields.io/badge/React%20Three%20Fiber-3D%20Auditorium-c52235?style=flat-square)](https://docs.pmnd.rs/react-three-fiber)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<br />

<img src="./public/images/preview-3d-booking.jpg" alt="Sylhet Cineplex 3D Auditorium & Seat Selection Preview" width="100%" />

</div>

---

## ✨ Features

- **Cinematic Theater Landing Page (`/`)**
  - Full-bleed auditorium hero with **Now Showing** portrait poster carousel and format filters (`All`, `IMAX`, `Dolby Atmos`, `2D Digital`).
  - **Today's Showtimes** 2-column schedule board with day tabs and direct time-slot booking links.
  - **Experiences, Concessions & Visit Us** sections tailored for Sylhet Cineplex (Zindabazar, Sylhet).
- **Interactive 3D Seat Preview (`/book`)**
  - Real-time 3D auditorium built with **Three.js** & **React Three Fiber** featuring 126 tiered stadium seats (Rows `A–I`, Columns `1–14`), center walkway, warm wall sconces, and an IMAX screen.
  - Click any seat to smoothly fly the camera into that seat's exact point-of-view with live **Distance to Screen**, **Field of View**, **Eye Height**, and sightline rating (`Too Close`, `Sweet Spot`, `Full Picture`).
  - Toggle anytime between **`FULL HALL VIEW`** and **`VIEW FROM <SEAT>`**.
- **BDT Ticket Summary, Payment Flow & QR E-Ticket**
  - Detailed **BDT (`৳`)** breakdown (`Standard ৳450`, `Recliner ৳750`, tax included).
  - Multi-method checkout supporting **bKash**, **Nagad**, **Rocket**, and **Card** with validation and authorization state.
  - Two-tone horizontal **Confirmation E-Ticket** with serrated ticket edges, deterministic **SVG QR Code**, booking reference (`SCX-XXXXXX`), and print support.

---

## 🛠 Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Typography:** `Plus Jakarta Sans`, `Cormorant Garamond`, `JetBrains Mono` (`next/font/google`)

---

## 📁 Project Structure

```text
Sylhet-Cineplex/
├── app/
│   ├── page.tsx            # Cinema landing page (Hero, Now Showing, Showtimes, Visit)
│   ├── book/page.tsx       # Interactive 3D seat selection & booking page
│   ├── layout.tsx          # Root layout & Google font configuration
│   └── globals.css         # Theme styles, ticket & responsive layouts
├── components/
│   ├── CinemaScene.tsx     # Three.js 3D auditorium, chairs, lighting & camera rig
│   └── TicketModal.tsx     # Ticket summary, payment gateway & QR e-ticket modal
├── lib/
│   ├── movies.ts           # Now Showing movies, formats, halls & showtimes
│   └── seats.ts            # 126-seat layout, BDT pricing & 3D sightline math
└── public/images/          # Movie posters, hero hall photo, logo & preview assets
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore the landing page, or go directly to [http://localhost:3000/book](http://localhost:3000/book) for the 3D seat preview.
