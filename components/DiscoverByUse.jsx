'use client';

const OPTIONS = [
  { number: '01', title: 'Layout 65%', description: 'Gọn gàng, vẫn đủ phím chức năng cơ bản.', term: '65%', className: 'discover-compact' },
  { number: '02', title: 'Layout 75%', description: 'Điểm cân bằng cho làm việc và góc setup.', term: '75%', className: 'discover-balanced' },
  { number: '03', title: 'Fullsize', description: 'Đủ cụm số cho nhập liệu và công việc.', term: 'Fullsize', className: 'discover-full' },
  { number: '04', title: 'Đang có sẵn', description: 'Xem nhanh các model có thể chọn mua.', term: 'Có sẵn', className: 'discover-stock' },
];

export default function DiscoverByUse() {
  const searchCatalog = (term) => {
    window.dispatchEvent(new CustomEvent('keyforge:search', { detail: term }));
    document.getElementById('san-pham')?.scrollIntoView({ behavior: 'smooth' });
  };

  return <section className="section-wrap discover-section">
    <div className="section-heading"><div><span className="eyebrow">FIND YOUR FORM</span><h2>Bắt đầu từ cách bạn dùng nó.</h2><p>Chọn layout hoặc tình trạng hàng để rút gọn danh sách.</p></div></div>
    <div className="discover-grid">{OPTIONS.map((option) => <button className={`discover-card ${option.className}`} key={option.number} type="button" onClick={() => searchCatalog(option.term)}><span className="discover-number">{option.number}</span><span className="discover-icon" aria-hidden="true">{option.number === '04' ? '✓' : '⌨'}</span><strong>{option.title}</strong><small>{option.description}</small><span className="discover-arrow">↗</span></button>)}</div>
  </section>;
}
