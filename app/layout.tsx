import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Sylhet Cineplex — Find your perfect seat', description: 'An immersive cinema seat selection experience.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
