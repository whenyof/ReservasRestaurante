import type { Metadata } from 'next';
import './globals.css';
import { ReservaProvider } from '@/contexts/ReservaContext';
import ToastContainer from '@/components/ui/ToastContainer';

export const metadata: Metadata = {
  title: 'La Brasería de Martín — Cocina moderna con alma asturiana',
  description: 'Restaurante de cocina moderna asturiana en el corazón de Asturias. Reserva tu mesa online.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col bg-[#0C0A09] text-stone-200">
        <ReservaProvider>
          {children}
          <ToastContainer />
        </ReservaProvider>
      </body>
    </html>
  );
}
