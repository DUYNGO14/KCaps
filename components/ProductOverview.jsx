'use client';
import { useState } from 'react';
import { ArrowUpRight, ShoppingBag, Minus, Plus } from 'lucide-react';
import { useCart } from './CartContext';

export default function ProductOverview({ product, model, isVega }) {
  const photos = [...new Set([...(product.images || []), product.image].filter(Boolean))];
  const [index, setIndex] = useState(isVega ? Math.max(0, photos.findIndex(url => url.includes('website-cover'))) : 0);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const { add } = useCart();
  const soldOut = product.availability === 'Hết hàng';
  const preorder = product.availability === 'Pre-order';

  return <div className="pdp-hero">
    <div className="pdp-gallery">
      <div className="pdp-frame"><img src={photos[index]} alt={model + ' · ảnh ' + (index + 1)} /></div>
      {photos.length > 1 && <div className="pdp-thumbs" role="group" aria-label="Chọn ảnh sản phẩm">{photos.map((url, i) => <button type="button" key={url} onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={'Xem ảnh ' + (i + 1)}><img src={url} alt="" /></button>)}</div>}
    </div>
    <section className="pdp-buy">
      <div className="pdp-brand">{[product.brand, product.layout].filter(Boolean).join(' · ')}</div>
      <h1>{model}</h1>
      {product.sku && <small>SKU {product.sku}</small>}
      <p className="pdp-lead">{isVega ? 'Bàn phím cơ fullsize với vỏ nhôm CNC, màn hình TFT và kết nối không dây 8K.' : product.name.includes(' - ') ? product.name.slice(model.length + 3) : product.variants}</p>
      <p className="pdp-price">{product.priceLabel || (product.price ? product.price.toLocaleString('vi-VN') + '₫' : 'Liên hệ')}</p>
      {product.availability && <strong className="pdp-status">{preorder ? 'Nhận đặt trước' : product.availability}</strong>}
      <div className="pdp-order">
        {!soldOut && <div className="pdp-stepper"><button type="button" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)} aria-label="Giảm số lượng"><Minus size={16}/></button><span aria-label="Số lượng">{quantity}</span><button type="button" onClick={() => setQuantity(quantity + 1)} aria-label="Tăng số lượng"><Plus size={16}/></button></div>}
        <button className="button button-dark" disabled={soldOut} onClick={() => { add(product, quantity); setMessage('Đã thêm ' + quantity + ' bàn phím vào giỏ.'); }}><ShoppingBag size={18}/>{soldOut ? 'Hết hàng' : 'Thêm vào giỏ'}</button>
      </div>
      <span className="pdp-feedback" role="status">{message}</span>
      <a className="pdp-source" href={product.url} target="_blank" rel="noreferrer">Xem phiên bản và giá tại KICAP <ArrowUpRight size={15}/></a>
    </section>
  </div>;
}
