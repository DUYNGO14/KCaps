import { Be_Vietnam_Pro, Inter, JetBrains_Mono } from 'next/font/google';
import { CartProvider } from '../components/CartContext';
import RobotAssistant from '../components/RobotAssistant';
import '../components/robot-assistant.css';
import './globals.css';

const headingFont = Be_Vietnam_Pro({ subsets: ['latin', 'vietnamese'], weight: ['600', '700', '800'], variable: '--font-heading', display: 'swap' });
const bodyFont = Inter({ subsets: ['latin', 'vietnamese'], weight: ['400', '500', '600', '700'], variable: '--font-body', display: 'swap' });
const monoFont = JetBrains_Mono({ subsets: ['latin', 'vietnamese'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });

export const metadata = {
  title: 'Kcapz — Nghe chất âm. Chọn chất phím.',
  description: 'Khám phá bàn phím theo layout, nghe thử sound profile từng phím và test phản hồi bàn phím ngay trên trình duyệt.',
  applicationName: 'Kcapz',
  icons: { icon: '/logo/favicon-light.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'light dark' };

// Run during HTML parsing so the first paint uses the saved palette.
const themeInit = `(() => {
  let theme;
  try {
    theme = localStorage.getItem('kcapz-theme') || localStorage.getItem('keyforge-theme');
  } catch {}
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${headingFont.variable} ${bodyFont.variable} ${monoFont.variable}`} suppressHydrationWarning>
      <head><script id="kcapz-theme-init" dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
      <body><CartProvider>{children}<RobotAssistant /></CartProvider></body>
    </html>
  );
}
