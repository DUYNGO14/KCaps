import Link from 'next/link';
import Nav from '../components/Nav';
import KeyboardScene from '../components/KeyboardScene';
import Products from '../components/Products';
import SoundLibrary from '../components/SoundLibrary';
import KeyboardTest from '../components/KeyboardTest';
import DiscoverByUse from '../components/DiscoverByUse';

export default function Home() {
  return <>
    <Nav />
    <main>
      <section className="hero" id="trang-chu">
        <KeyboardScene />
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow"><i /> DISCOVER YOUR SOUND</span>
          <h1>Nghe chất âm.<br /><em>Chọn chất phím.</em></h1>
          <p>Nghe thử âm gõ, khám phá công nghệ và tìm chiếc bàn phím mang dấu ấn riêng của bạn.</p>
          <div className="hero-actions"><Link className="button button-dark" href="/sound-test">Nghe thử âm thanh <span>↗</span></Link><a className="button button-quiet" href="#san-pham">Khám phá bàn phím</a></div>
          <div className="hero-proof"><div className="proof-avatars"><span>K</span><span>C</span><span>+</span></div><span><strong>94 mẫu bàn phím</strong><br />cùng sound profile từ các build thật</span></div>
        </div>
        <div className="hero-note"><span>01 / 04</span><span>FIND YOUR FEEL</span><span>↓</span></div>
      </section>

      <section className="intro-rail" aria-label="Điểm bắt đầu">
        <div><span className="eyebrow">START HERE</span><strong>Không biết bắt đầu từ đâu?</strong></div>
        <a href="#san-pham">Tìm layout hợp tay <span>↗</span></a>
        <a href="#sound-library">Nghe sound profile <span>↗</span></a>
        <Link href="/keyboard-test">Test bàn phím <span>↗</span></Link>
      </section>

      <DiscoverByUse />
      <Products />

      <section className="sound-banner">
        <div className="sound-banner-copy"><span className="eyebrow">DON’T GUESS THE SOUND</span><h2>Đừng chỉ đọc thông số.<br /><em>Hãy nghe từng phím.</em></h2><p>Chất âm thay đổi theo switch, keycap, foam và cả cách build. Nghe thử trước khi quyết định.</p><a className="button button-light" href="#sound-library">Mở sound studio <span>↗</span></a></div>
        <div className="sound-wave" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
        <div className="sound-banner-index">K—SOUND / 101</div>
      </section>

      <SoundLibrary />
      <KeyboardTest />

      <section className="guide-section section-wrap" id="huong-dan">
        <div className="section-heading"><div><span className="eyebrow">FIELD NOTES & GUIDES</span><h2>Chọn tự tin hơn, từng bước một.</h2><p>Thông tin model, cấu hình và trải nghiệm gõ được gom lại trong một chỗ.</p></div><a className="text-link" href="/products/kicap/catalog.html">Mở catalogue ảnh <span>↗</span></a></div>
        <div className="guide-grid">
          <a className="guide-card guide-dark" href="#san-pham"><span className="guide-label">01 / CHỌN MODEL</span><span className="guide-icon">⌨</span><strong>Tìm đúng form bàn phím</strong><p>Lọc layout 65%, 75%, TKL hoặc Fullsize theo bàn làm việc của bạn.</p><span className="guide-link">Xem bàn phím <b>↗</b></span></a>
          <a className="guide-card guide-gold" href="#sound-library"><span className="guide-label">02 / NGHE TRƯỚC</span><span className="guide-icon">♫</span><strong>Chất âm từ build thật</strong><p>Thử từng phím trong profile, so sánh switch và cấu hình khác nhau.</p><span className="guide-link">Mở sound library <b>↗</b></span></a>
          <Link className="guide-card guide-light" href="/keyboard-test"><span className="guide-label">03 / KIỂM TRA</span><span className="guide-icon">✓</span><strong>Test bàn phím của bạn</strong><p>Kiểm tra nhanh phản hồi từng phím trực tiếp trên trình duyệt.</p><span className="guide-link">Bắt đầu test <b>↗</b></span></Link>
        </div>
      </section>

      <section className="closing-cta"><span className="eyebrow">BUILD YOUR DAILY DRIVER</span><h2>Chiếc phím tốt nhất là chiếc<br />hợp với <em>nhịp của bạn.</em></h2><a className="button button-light" href="#san-pham">Tìm bàn phím của bạn <span>↗</span></a></section>
    </main>
    <footer className="site-footer" id="footer">
      <div className="footer-main"><a className="brand footer-brand" href="#trang-chu" aria-label="Kcapz trang chủ"><span className="brand-lockup"><img className="brand-logo logo-for-light" src="/logo/Kcapz%20Keycap%20Logo%20with%20Purple%20Accents.png" alt="Kcapz" /><img className="brand-logo logo-for-dark" src="/logo/Glossy%20Silver%20Keycap%20Logo%20with%20Purple%20Accents.png" alt="" /><small>Your Keys. Your Sound.</small></span></a><p>Bàn phím, chất âm và những lựa chọn<br />được làm rõ trước khi bạn build.</p><a className="footer-contact" href="https://kicap.vn/" target="_blank" rel="noreferrer">Nguồn dữ liệu: KICAP ↗</a></div>
      <div className="footer-links"><div><span>KHÁM PHÁ</span><a href="#san-pham">Bàn phím cơ</a><a href="#sound-library">Sound library</a><Link href="/keyboard-test">Test bàn phím</Link></div><div><span>HƯỚNG DẪN</span><a href="#huong-dan">Hướng dẫn chọn phím</a><a href="#sound-library">Nghe thử sound profile</a><a href="/products/kicap/catalog.html">Catalogue ảnh</a></div></div>
      <div className="footer-bottom"><span>© 2026 KCAPZ. YOUR KEYS. YOUR SOUND.</span><a href="#trang-chu">Lên đầu trang ↑</a></div>
    </footer>
  </>;
}
