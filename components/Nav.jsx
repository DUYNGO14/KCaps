'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, CircleHelp, Menu, Moon, Search, ShoppingCart, Sun, X } from 'lucide-react';
import { productPath } from '../lib/product-path';
import { useCart } from './CartContext';

const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value || 0);
const setThemeFavicon = (theme) => {
  let favicon = document.querySelector('link[data-kcapz-theme-icon]');
  if (!favicon) {
    favicon = document.createElement('link');
    favicon.rel = 'icon';
    favicon.type = 'image/png';
    favicon.dataset.kcapzThemeIcon = 'true';
    document.head.appendChild(favicon);
  }
  favicon.href = theme === 'dark' ? '/logo/favicon-dark.png' : '/logo/favicon-light.png';
};

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, items, remove, setQuantity, clear } = useCart();
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [guideInView, setGuideInView] = useState(false);
  const cartItems = Object.values(items);
  const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price || 0) * item.quantity, 0);
  const homeAnchor = (id) => pathname === '/' ? `#${id}` : `/#${id}`;

  useEffect(() => {
    if (pathname !== '/') return;
    const guide = document.getElementById('huong-dan');
    if (!guide) return;

    const observer = new IntersectionObserver(([entry]) => {
      setGuideInView(entry.isIntersecting);
    }, { rootMargin: '-70px 0px -35% 0px' });
    observer.observe(guide);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setThemeFavicon(document.documentElement.dataset.theme);
  }, []);

  const toggleTheme = () => {
    const current = document.documentElement.dataset.theme || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('kcapz-theme', next); } catch {}
    setThemeFavicon(next);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    if (pathname !== '/') {
      router.push(`/?q=${encodeURIComponent(search.trim())}#san-pham`);
      return;
    }
    window.dispatchEvent(new CustomEvent('keyforge:search', { detail: search.trim() }));
    document.getElementById('san-pham')?.scrollIntoView({ behavior: 'smooth' });
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const continueToProducts = () => {
    setCartOpen(false);
    if (pathname !== '/') router.push('/#san-pham');
    else document.getElementById('san-pham')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="site-header">
        <div className="nav-main">
          <Link className="brand" href={homeAnchor('trang-chu')} aria-label="Kcapz trang chủ"><span className="brand-lockup"><img className="brand-logo logo-for-light" src="/logo/Kcapz%20Keycap%20Logo%20with%20Purple%20Accents.png" alt="Kcapz" /><img className="brand-logo logo-for-dark" src="/logo/Glossy%20Silver%20Keycap%20Logo%20with%20Purple%20Accents.png" alt="" /><small>Your Keys. Your Sound.</small></span></Link>
          <nav className={`nav-links ${mobileOpen ? 'is-open' : ''}`} aria-label="Điều hướng chính">
            <Link href={homeAnchor('san-pham')} aria-current={(pathname === '/' && !guideInView) || pathname.startsWith('/ban-phim/') ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Bàn phím</Link>
            <Link href="/sound-test" aria-current={pathname === '/sound-test' ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Sound Lab</Link>
            <Link href="/keyboard-test" aria-current={pathname === '/keyboard-test' ? 'page' : undefined} onClick={() => setMobileOpen(false)}>Test phím</Link>
            <Link href={homeAnchor('huong-dan')} aria-current={pathname === '/' && guideInView ? 'location' : undefined} onClick={() => setMobileOpen(false)}>Hướng dẫn</Link>
            <Link href={homeAnchor('san-pham')} className="nav-highlight" onClick={() => setMobileOpen(false)}>Khám phá <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.8} /></Link>
          </nav>
          <div className="nav-actions">
            <button className={`icon-action search-trigger ${searchOpen ? 'is-active' : ''}`} type="button" onClick={() => { setMobileOpen(false); setSearchOpen((open) => !open); }} aria-label={searchOpen ? 'Đóng tìm kiếm' : 'Tìm kiếm'} aria-expanded={searchOpen}><Search aria-hidden="true" size={19} strokeWidth={1.8} /></button>
            <button className="icon-action theme-action" type="button" onClick={toggleTheme} aria-label="Đổi giao diện sáng hoặc tối"><Moon className="theme-icon-light" aria-hidden="true" size={17} strokeWidth={1.7} /><Sun className="theme-icon-dark" aria-hidden="true" size={17} strokeWidth={1.7} /><span className="theme-label theme-label-light">Tối</span><span className="theme-label theme-label-dark">Sáng</span></button>
            <Link className="icon-action support-action" href={homeAnchor('huong-dan')} aria-label="Hỗ trợ"><CircleHelp aria-hidden="true" size={18} strokeWidth={1.7} /></Link>
            <button className="cart-action" type="button" onClick={() => setCartOpen(true)} aria-label={`Giỏ hàng, ${count} sản phẩm`}><ShoppingCart aria-hidden="true" size={19} strokeWidth={1.7} /><span>Giỏ hàng</span><b>{count}</b></button>
            <button className="mobile-menu-button" type="button" onClick={() => { setSearchOpen(false); setMobileOpen((open) => !open); }} aria-expanded={mobileOpen} aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}>{mobileOpen ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}</button>
          </div>
        </div>
        {searchOpen && <form className="nav-search nav-search-panel" role="search" onSubmit={submitSearch}>
          <Search aria-hidden="true" size={18} strokeWidth={1.8} />
          <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm bàn phím, layout, switch..." aria-label="Tìm sản phẩm" />
          <button type="submit">Tìm kiếm</button>
        </form>}
      </header>

      {cartOpen && <div className="cart-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false); }}>
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Giỏ hàng">
          <div className="drawer-head"><div><span className="eyebrow">YOUR BAG</span><h2>Giỏ hàng <small>({count})</small></h2></div><button className="close-button" type="button" onClick={() => setCartOpen(false)} aria-label="Đóng giỏ hàng">×</button></div>
          {cartItems.length ? <>
            <div className="drawer-items">{cartItems.map(({ product, quantity }) => <div className="drawer-item" key={product.id}>
              <img src={product.image} alt="" />
              <div className="drawer-item-info"><strong><Link href={productPath(product)} onClick={() => setCartOpen(false)}>{product.name}</Link></strong><span>{product.priceLabel || money(product.price)}</span><div className="quantity-control"><button type="button" onClick={() => setQuantity(product.id, quantity - 1)} aria-label="Giảm số lượng">−</button><span>{quantity}</span><button type="button" onClick={() => setQuantity(product.id, quantity + 1)} aria-label="Tăng số lượng">+</button><button className="remove-item" type="button" onClick={() => remove(product.id)}>Xóa</button></div></div>
            </div>)}</div>
            <div className="drawer-total"><span>Tạm tính</span><strong>{money(subtotal)}</strong></div>
            <p className="drawer-note">Mở từng sản phẩm để xem tùy chọn và thông tin đặt hàng.</p>
            <button className="button button-dark drawer-cta" type="button" onClick={continueToProducts}>Tiếp tục khám phá <span>↗</span></button>
            <button className="text-button clear-cart" type="button" onClick={clear}>Xóa toàn bộ giỏ hàng</button>
          </> : <div className="empty-cart"><span>▱</span><h3>Giỏ hàng đang trống</h3><p>Thêm một chiếc phím hợp gu để bắt đầu build góc làm việc của bạn.</p><button className="button button-dark" type="button" onClick={continueToProducts}>Khám phá bàn phím</button></div>}
        </aside>
      </div>}
    </>
  );
}
