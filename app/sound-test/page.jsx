import Link from 'next/link';
import Nav from '../../components/Nav';
import SoundTestPage from '../../components/SoundTestPage';

export const metadata = {
  title: 'Sound Lab — Thư viện âm gõ | Kcapz',
  description: 'Tìm, nghe thử và so sánh sound profile bàn phím cơ theo switch, keycap và chất âm.',
};

export default function SoundTestRoute() {
  return <>
    <Nav />
    <SoundTestPage />
    <footer className="sound-test-footer"><Link className="sound-footer-brand" href="/" aria-label="Kcapz trang chủ"><img className="logo-for-light" src="/logo/Kcapz%20Keycap%20Logo%20with%20Purple%20Accents.png" alt="Kcapz" /><img className="logo-for-dark" src="/logo/Glossy%20Silver%20Keycap%20Logo%20with%20Purple%20Accents.png" alt="" /></Link><span>Your Keys. Your Sound. · Thư viện âm gõ</span><Link href="/">Về trang chủ ↗</Link></footer>
  </>;
}
