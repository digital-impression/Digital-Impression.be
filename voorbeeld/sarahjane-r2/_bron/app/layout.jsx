import './globals.css';

export const metadata = {
  title: 'Sarah-Jane | Schoonheidssalon in Tongeren',
  description: 'Gelaatsverzorging, HydraFacial, wenkbrauwen en wimpers, make-up en voetverzorging bij Sarah-Jane in de Kremersstraat in Tongeren. 5,0 op Google uit 109 reviews.',
  robots: { index: false },
  icons: { icon: '/voorbeeld/sarahjane-r2/img/logo-d.png' },
  openGraph: { images: ['https://digital-impression.be/voorbeeld/sarahjane-r2/shot.jpg'] },
};

export const viewport = { themeColor: '#f7f1e8' };

export default function RootLayout({ children }) {
  return (
    <html lang="nl-BE">
      <body>{children}</body>
    </html>
  );
}
