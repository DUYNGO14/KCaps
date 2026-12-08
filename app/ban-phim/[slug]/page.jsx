import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AudioLines, ChevronRight } from 'lucide-react';
import Nav from '../../../components/Nav';
import ProductOverview from '../../../components/ProductOverview';
import ProductDescription from '../../../components/ProductDescription';
import catalog from '../../../data/store-keyboards.json';
import { productSlug } from '../../../lib/product-path';
import './detail.css';

const products = new Map(catalog.map(product => [productSlug(product), product]));
export const dynamicParams = false;
export const generateStaticParams = () => Array.from(products.keys(), slug => ({ slug }));

export async function generateMetadata({ params }) {
  const product = products.get((await params).slug);
  if (!product) notFound();
  return { title: product.name + ' | Kcapz', description: product.summary };
}

const vegaSpecs = [
  ['Bố cục', '108 phím, có cụm số'], ['Vỏ', 'Nhôm 6063 CNC'],
  ['Cấu trúc', 'Gasket mount · plate FR4'], ['Pin', '12.000 mAh'],
  ['Kết nối', 'USB-C, 2.4 GHz và Bluetooth'], ['Polling rate', '8.000 Hz qua USB-C và 2.4 GHz'],
  ['Màn hình', 'TFT màu'], ['Phiên bản', '5 kit và 6 bản lắp sẵn'],
];

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = products.get(slug);
  if (!product) notFound();
  const isVega = slug === 'vega108';
  const model = isVega ? 'Vega108' : product.name.split(' - ')[0];
  const paragraphs = (product.description || '').trim().split(/\r?\n\s*\n/).map(text => text.trim()).filter(Boolean);
  const intro = isVega
    ? 'Vega108 dành trọn một cụm phím số cho công việc nhập liệu. Bên trong vỏ nhôm là plate FR4 và năm lớp đệm âm. Bản kit cho phép tự chọn switch và keycap, còn bản lắp sẵn có các lựa chọn keycap PBT hoặc PC tùy màu.'
    : paragraphs.find(text => text.length >= 90 && text.length <= 420 && /[.!?]$/.test(text)) || product.summary;
  const specs = isVega ? vegaSpecs : [
    ['Thương hiệu', product.brand], ['Bố cục', product.layout], ['Mã sản phẩm', product.sku],
    ['Phiên bản', product.variants], ...(product.specifications || []).map(s => [s.name, s.value]),
  ].filter(([, value]) => value);

  return <><Nav /><main className="pdp">
    <nav className="pdp-crumb" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><ChevronRight size={14}/><Link href="/#san-pham">Bàn phím cơ</Link><ChevronRight size={14}/><span aria-current="page">{model}</span></nav>
    <ProductOverview key={slug} product={product} model={model} isVega={isVega} />
    <div className="pdp-details">
      <section><h2>Thông số kỹ thuật</h2><dl className="pdp-specs">{specs.map(([label,value], i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></section>
      <section><h2>Giới thiệu {model}</h2>
        <p>{intro}</p>
        {paragraphs.length > 0 && <ProductDescription key={slug} model={model}>
          {paragraphs.map((text, index) => {
            const heading = text.length <= 80 && /\p{L}/u.test(text) && (text.endsWith(':') || text === text.toLocaleUpperCase('vi'));
            return heading ? <h3 key={index}>{text}</h3> : <p key={index}>{text}</p>;
          })}
        </ProductDescription>}
        {product.soundProfiles?.length > 0 && <div className="pdp-sounds"><h3>Nghe âm gõ</h3>{product.soundProfiles.map(profile => <Link key={profile.url} href={'/sound-test?profile=' + encodeURIComponent(new URL(profile.url).searchParams.get('id'))}><AudioLines size={17}/>{profile.name}<ChevronRight size={15}/></Link>)}</div>}
      </section>
    </div>
  </main></>;
}
