import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/layout/CartDrawer';
import AnnouncementBar from '@/components/layout/AnnouncementBar';

export const metadata = {
  title: 'Pureleaf — Natural Skincare, Toxin-Free',
  description: 'Clean, dermatologically tested skincare powered by nature.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-brand-ink antialiased">
        <AnnouncementBar />
        <Header />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
      </body>
    </html>
  );
}
