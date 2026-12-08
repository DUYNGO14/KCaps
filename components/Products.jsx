'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { productPath } from '../lib/product-path';
import KEYBOARDS from '../data/store-keyboards.json';
import { useCart } from './CartContext';

const CATEGORIES = ['Tất cả', '75%', '65%', 'TKL', 'Fullsize', '98%', 'Có sẵn'];
const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value || 0);

function ProductCard({ product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = /hết hàng/i.test(product.availability);
  const addToCart = () => {
    if (soldOut) return;
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return <article className="product-card">
    <Link className="product-image" href={productPath(product)} aria-label={`Xem chi tiết ${product.name}`}>
      {product.image ? <img src={product.image} alt={product.name} loading="lazy" decoding="async" /> : <div className="image-placeholder">KF<span>⌨</span></div>}
      <span className={`stock-pill ${soldOut ? 'is-sold-out' : ''}`}>{product.availability || 'Đang cập nhật'}</span>
      {product.soundProfileCount > 0 && <span className="sound-pill">♫ {product.soundProfileCount} sound profile</span>}
      <span className="image-arrow">↗</span>
    </Link>
    <div className="product-info">
      <div className="product-meta"><span>{product.brand || 'Kcapz'}</span><span>{product.layout || 'Mechanical'}</span></div>
      <h3><Link className="product-title-button" href={productPath(product)}>{product.name}</Link></h3>
      <p className="product-summary">{product.summary || `${product.sku} · ${product.variants || 'Nhiều cấu hình'}`}</p>
      <div className="product-bottom">
        <div><strong className="product-price">{product.priceLabel || money(product.price)}</strong><span className="variant-count">{product.variants || product.sku}</span></div>
        <button className={`add-button ${added ? 'is-added' : ''}`} type="button" disabled={soldOut} onClick={addToCart} aria-label={`Thêm ${product.name} vào giỏ hàng`}>
          {soldOut ? 'Hết hàng' : added ? 'Đã thêm ✓' : 'Thêm vào giỏ'}
        </button>
      </div>
    </div>
  </article>;
}

export default function Products() {
  const [category, setCategory] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('latest');
  const [visible, setVisible] = useState(12);

  useEffect(() => {
    const receiveSearch = (event) => { setQuery(event.detail || ''); setCategory('Tất cả'); setVisible(12); };
    const initialQuery = new URLSearchParams(window.location.search).get('q');
    if (initialQuery) setQuery(initialQuery);
    window.addEventListener('keyforge:search', receiveSearch);
    return () => window.removeEventListener('keyforge:search', receiveSearch);
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('vi');
    const result = KEYBOARDS.filter((product) => {
      const matchesCategory = category === 'Tất cả' ||
        (category === 'Có sẵn' ? /có sẵn/i.test(product.availability) : product.layout.toLowerCase().includes(category.toLowerCase()));
      const haystack = `${product.name} ${product.brand} ${product.sku} ${product.layout} ${product.availability} ${product.summary}`.toLocaleLowerCase('vi');
      return matchesCategory && (!term || haystack.includes(term));
    });
    if (sort === 'price-low') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') result.sort((a, b) => b.price - a.price);
    if (sort === 'available') result.sort((a, b) => Number(/hết hàng/i.test(a.availability)) - Number(/hết hàng/i.test(b.availability)));
    return result;
  }, [category, query, sort]);

  useEffect(() => setVisible(12), [category, query, sort]);
  const featured = KEYBOARDS.slice(0, 4);

  return <>
    <section className="section-wrap featured-section" id="ban-phim-moi">
      <div className="section-heading">
        <div><span className="eyebrow">KEYBOARD · CURATED</span><h2>Bàn phím mới nhất</h2><p>Những layout và cấu hình đáng khám phá tuần này.</p></div>
        <a className="text-link" href="#san-pham">Xem toàn bộ 94 mẫu <span>↗</span></a>
      </div>
      <div className="featured-grid">{featured.map((product, index) => <ProductCard key={product.id} product={product} />)}</div>
    </section>

    <section className="section-wrap catalog-section" id="san-pham">
      <div className="section-heading catalog-heading">
        <div><span className="eyebrow">THE KEYBOARD SHELF</span><h2>Tìm chiếc phím hợp tay.</h2><p>Lọc theo layout, tình trạng hàng hoặc tìm theo model và SKU.</p></div>
        <label className="sort-control">Sắp xếp <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sắp xếp sản phẩm"><option value="latest">Mới nhất</option><option value="available">Còn hàng trước</option><option value="price-low">Giá thấp đến cao</option><option value="price-high">Giá cao đến thấp</option></select></label>
      </div>
      <div className="catalog-tools">
        <div className="filter-tabs" role="group" aria-label="Lọc theo layout">{CATEGORIES.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
        <label className="catalog-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên phím, thương hiệu, SKU..." aria-label="Tìm trong danh mục" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Xóa tìm kiếm">×</button>}</label>
      </div>
      <p className="result-count">{filtered.length} bàn phím {query ? `cho “${query}”` : 'trong bộ sưu tập'}</p>
      {filtered.length ? <div className="product-grid">{filtered.slice(0, visible).map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="no-results"><span>⌕</span><h3>Chưa tìm thấy model phù hợp</h3><p>Thử một từ khóa khác hoặc bỏ bộ lọc để xem tất cả bàn phím.</p><button className="button button-outline" type="button" onClick={() => { setCategory('Tất cả'); setQuery(''); }}>Xóa bộ lọc</button></div>}
      {filtered.length > visible && <button className="load-more" type="button" onClick={() => setVisible((count) => count + 12)}>Tải thêm bàn phím <span>↓</span></button>}
    </section>
  </>;
}
