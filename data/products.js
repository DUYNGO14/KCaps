export const CATEGORIES = ['Tất cả', 'Bàn phím cơ', 'Keycap', 'Switch', 'Kê tay', 'Cáp coil', 'Mousepad', 'Dụng cụ'];

/* c = [màu nền, màu chính, màu nhấn] dùng cho hình minh hoạ SVG.
   Có ảnh thật thì thêm trường image: '/products/ten-file.jpg' (đặt file trong thư mục public). */
export const PRODUCTS = [
  { id: 'forge-65', name: 'Forge 65 hot-swap', cat: 'Bàn phím cơ', price: 2890000, old: 3290000, tag: 'Bán chạy', note: '65%, gasket mount, case nhôm, hot-swap 5 chân', c: ['#242d44', '#ece8de', '#f2a93b'] },
  { id: 'forge-75', name: 'Forge 75 gasket', cat: 'Bàn phím cơ', price: 3690000, tag: 'Mới', note: '75%, 3 chế độ kết nối, foam tiêu âm', c: ['#3b4a6b', '#ece8de', '#f2a93b'] },
  { id: 'forge-tkl', name: 'Forge TKL nhôm CNC', cat: 'Bàn phím cơ', price: 4950000, note: 'TKL, nhôm nguyên khối, có núm xoay', c: ['#1d2a3a', '#d9d4c7', '#7a6cff'] },
  { id: 'milk-cream', name: 'Keycap Milk Cream PBT', cat: 'Keycap', price: 790000, note: 'Cherry profile, 135 phím, in dye-sub', c: ['#ece8de', '#3b4a6b', '#f2a93b'] },
  { id: 'midnight', name: 'Keycap Midnight Slate PBT', cat: 'Keycap', price: 890000, old: 990000, note: 'Cherry profile, 142 phím, double-shot', c: ['#3b4a6b', '#ece8de', '#f2a93b'] },
  { id: 'thock-linear', name: 'Switch Thock Linear (70 cái)', cat: 'Switch', price: 490000, tag: 'Bán chạy', note: 'Linear 45 g, đã lube sẵn từ nhà máy', c: ['#7a6cff', '#ece8de', '#f2a93b'] },
  { id: 'amber-tactile', name: 'Switch Amber Tactile (70 cái)', cat: 'Switch', price: 520000, note: 'Tactile 55 g, tiếng gõ trầm', c: ['#f2a93b', '#2a1a05', '#ece8de'] },
  { id: 'tester', name: 'Bộ switch tester 12 loại', cat: 'Switch', price: 190000, note: 'Thử linear, tactile, clicky trước khi mua', c: ['#46536a', '#ece8de', '#f2a93b'] },
  { id: 'wrest', name: 'Kê tay gỗ óc chó 65%', cat: 'Kê tay', price: 450000, note: 'Gỗ phủ dầu, đệm cao su chống trượt', c: ['#8a5a3b', '#a87449', '#f2a93b'] },
  { id: 'coil', name: 'Cáp coil USB-C 1.8 m', cat: 'Cáp coil', price: 390000, note: 'Dây bọc nylon, đầu hàng không tháo rời', c: ['#ece8de', '#3b4a6b', '#f2a93b'] },
  { id: 'deskmat', name: 'Deskmat Fog 900×400', cat: 'Mousepad', price: 350000, note: 'Bề mặt vải mịn, đế cao su dày 3 mm', c: ['#6d7f99', '#242d44', '#f2a93b'] },
  { id: 'lube', name: 'Bộ lube và dụng cụ mod', cat: 'Dụng cụ', price: 290000, note: 'Lube, cọ, nhíp, kéo stab, tool tháo keycap', c: ['#242d44', '#ece8de', '#7a6cff'] },
];
