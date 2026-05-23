import type { Metadata, Viewport } from 'next';
import { CalculatorProvider } from '@/context/CalculatorContext';
import { FloatingSummary }    from '@/components/ui/FloatingSummary';
import './globals.css';

export const metadata: Metadata = {
  title:       'Calculadora Laboral Chile — Ayuda Laboral Gratis',
  description: 'Calcula tu finiquito, verifica tu liquidación de sueldo o detecta irregularidades en tus cotizaciones AFP y salud.',
  keywords:    ['finiquito', 'liquidación', 'cotizaciones', 'AFP', 'laboral', 'Chile'],
  authors:     [{ name: 'Ayuda Laboral Gratis' }],
};

export const viewport: Viewport = {
  width:              'device-width',
  initialScale:       1,
  maximumScale:       1,
  themeColor:         '#1E40AF',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <CalculatorProvider>
          {children}
          <FloatingSummary />
        </CalculatorProvider>
      </body>
    </html>
  );
}
