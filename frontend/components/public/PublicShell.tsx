'use client';

import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function PublicShell({ children, homeGlass = false }: { children: React.ReactNode; homeGlass?: boolean }) {
  return (
    <div className={`flex min-h-screen flex-col glass-home ${homeGlass ? 'glass-landing' : 'glass-public'}`}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
