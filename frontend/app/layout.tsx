import type { Metadata } from 'next';
import './globals.css';
import './home-glass.css';
import { AuthProvider } from '@/context/AuthContext';
import { SettingsProvider } from '@/context/SettingsContext';
import Chatbot from '@/components/chatbot/Chatbot';

export const metadata: Metadata = {
  title: {
    default: 'TeknikoAI – AI Training, Development & Placement Center in Noida, India',
    template: '%s | TeknikoAI',
  },
  description:
    'AI Training, Development & Placement Center in Noida, India',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'TeknikoAI',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white font-sans text-[14px] text-slate-800 antialiased">
        <SettingsProvider>
          <AuthProvider>{children}<Chatbot /></AuthProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
