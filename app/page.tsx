'use client';

// app/layout.tsx or pages/_app.tsx
import '../styles/globals.css';


import SocialExport from '../components/SocialExport';

export default function Home() {
  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <SocialExport />
    </main>
  );
}