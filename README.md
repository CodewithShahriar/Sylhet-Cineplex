<div align="center">

<img src="./public/images/sylhet-cineplex-logo.png" alt="Sylhet Cineplex Logo" width="84" />

# Sylhet Cineplex

### Immersive 3D Cinema Seat Booking & Management System

A modern cinema booking platform featuring an interactive 3D auditorium, immersive seat-level viewing perspectives, dynamic seat selection, and a centralized administration portal.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React Three Fiber](https://img.shields.io/badge/React%20Three%20Fiber-3D%20Auditorium-c52235?style=flat-square)](https://docs.pmnd.rs/react-three-fiber)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

<br />

<a href="./public/videos/sylhet-cineplex.mp4"><img src="./public/images/sylhet-cineplex.gif" alt="Sylhet Cineplex interactive 3D seat booking demo" width="100%" /></a>

</div>


## ✨ Overview

Sylhet Cineplex is an interactive cinema booking application designed to enhance the movie-ticket booking experience through 3D visualization.

Users can explore a virtual cinema auditorium, preview viewing angles from individual seats, select available seats, and calculate booking totals. Administrators can manage bookings, seats, customers, and movie shows through a dedicated admin portal.

The current project uses mock data and browser-based persistence for demonstration purposes.

## 🚀 Features

### 🎥 Interactive 3D Cinema
- Procedurally generated 3D cinema seats.
- Realistic auditorium with red upholstered seating.
- Large cinema screen with movie visuals.
- Smooth camera transitions between seat viewpoints.
- Viewing distance, field of view (FOV), and viewing categories.
- Visual highlighting of selected seats.

### 💺 Smart Seat Booking
- 9 seating rows (A–I).
- 14 seats per row.
- Standard and Recliner seat types.
- Interactive seat selection and availability indicators.
- Dynamic pricing and multi-seat selection.
- Automatic booking total calculation.

### 🛠️ Admin Portal
- Booking and occupancy dashboard.
- Booking creation, details, and cancellation.
- Interactive seat management.
- Seat blocking and unblocking.
- Customer directory and booking history.
- Movie and show management.
- Demo data initialization and reset.

### 🔄 Booking Synchronization
- Shared booking state between public and admin interfaces.
- Seat availability updates after booking changes.
- Seat release after booking cancellation.
- Browser local storage persistence.
- Cross-tab synchronization where supported.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Customer] --> B[Public Booking Interface]
    C[Administrator] --> D[Admin Portal]

    B --> E[Shared Application State]
    D --> E

    E --> F[Seat Management]
    E --> G[Booking Management]
    E --> H[Show Management]
    E --> I[Customer Management]

    F --> J[Seat Availability]
    G --> K[Booking Records]
    H --> L[Show Configuration]
    I --> M[Customer Records]

    E --> N[Local Storage]
```

### Booking Workflow

1. Customers select an available show and seats.
2. The application validates seat availability.
3. A booking record is created.
4. Seat availability and booking information are updated.
5. Administrators can view and manage the booking.
6. Cancelling a booking releases its seats unless an administrator explicitly blocks them.

## 🧰 Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type-safe development |
| Three.js | 3D rendering |
| React Three Fiber | React-based 3D scenes |
| Drei | 3D utilities |
| Framer Motion | Animations |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Local Storage | Demo data persistence |

## 📁 Project Structure

```text
sylhet-cineplex/
├── public/
│   └── images/
│       └── movie-poster.jpg
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── admin/
│   │   │   └── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── cinema/
│   │   ├── seats/
│   │   ├── booking/
│   │   └── admin/
│   ├── hooks/
│   ├── lib/
│   └── types/
├── package.json
├── tsconfig.json
└── README.md
```

*The actual directory structure may differ depending on the implementation.*

## ⚙️ Getting Started

### Prerequisites

- Node.js (compatible LTS version)
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/sylhet-cineplex.git
```

Navigate to the project directory:

```bash
cd sylhet-cineplex
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application:

- **Public Website:** http://localhost:3000
- **Admin Portal:** http://localhost:3000/admin

The admin portal may require demo authentication if configured.

Replace `YOUR_USERNAME` with your actual GitHub username.


## 🧪 Demo Environment

The application can use mock bookings, customers, shows, and seat availability.

- Available seats can be selected.
- Booked and blocked seats cannot be selected.
- Administrators can inspect and manage bookings.
- Cancelled bookings remain in the booking history.
- Seat availability is maintained independently for each show.

Demo changes may persist in browser local storage. Clearing local storage can remove saved changes.

## 🔐 Security & Production Readiness

This project is currently designed as a frontend demonstration.

Production deployment would require:

- A persistent database and backend API.
- Server-side authentication and role-based access control.
- Atomic seat reservation to prevent double booking.
- Secure payment integration.
- Email and SMS notifications.
- Server-side validation and error handling.
- Audit logs for administrative actions.

Local storage alone is not sufficient for secure, multi-user production bookings.

## 🗺️ Future Enhancements

- Backend API and database integration.
- Customer accounts and secure admin authentication.
- Online payment integration.
- Email and SMS booking notifications.
- Real-time seat synchronization across devices.
- Multiple cinema halls and show schedules.
- Digital tickets and booking receipts.
- Revenue analytics and reporting.

## 🎯 Project Goal

Sylhet Cineplex explores the integration of immersive 3D visualization with a practical cinema seat-booking workflow, making it easier for users to understand and select their preferred viewing positions.

---

**Built with Next.js, React Three Fiber, and Three.js.**

*An immersive cinema experience, from seat selection to theatre management.*
