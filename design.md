# Kcapz — Design System

> Nghe chất âm. Chọn chất phím.

Tài liệu định hướng UI/UX cho website Kcapz, hỗ trợ khám phá bàn phím cơ, nghe thử âm gõ và so sánh thông số trước khi lựa chọn sản phẩm.

## 1. Brand identity

- **Thương hiệu:** Kcapz
- **Slogan:** Nghe chất âm. Chọn chất phím.
- **English tagline:** Your Keys. Your Sound.
- **Mô tả:** Nghe thử âm gõ, khám phá công nghệ, so sánh thông số và tìm chiếc bàn phím phù hợp với phong cách của bạn.
- **Tính năng âm thanh:** Kcapz Sound Lab
- **Phong cách:** Modern Tech, Minimalism, hiện đại, cao cấp; tránh lạm dụng hiệu ứng gaming.
- **Màu nhận diện:** Violet `#7C3AED`.
- **Logo:** sử dụng phiên bản Light/Dark tương ứng; favicon chỉ dùng biểu tượng keycap chữ K, nền trong suốt.

## 2. Color system

| Token | Light Mode | Dark Mode |
|---|---|---|
| Brand | `#7C3AED` | `#7C3AED` |
| Primary | `#7C3AED` | `#A78BFA` |
| Primary hover | `#6D28D9` | `#C4B5FD` |
| Primary foreground | `#FFFFFF` | `#171020` |
| Secondary | `#EDE9FE` | `#2D2145` |
| Accent | `#A855F7` | `#C084FC` |
| Background | `#F8F9FC` | `#0D0D14` |
| Surface / Card | `#FFFFFF` | `#171720` |
| Surface hover | `#F1F0F7` | `#22222E` |
| Border | `#E2E4EC` | `#2C2C3A` |
| Foreground | `#18181B` | `#F4F4F5` |
| Muted foreground | `#64748B` | `#A1A1AA` |
| Success | `#15803D` | `#34D399` |
| Warning | `#B45309` | `#FBBF24` |
| Error | `#DC2626` | `#F87171` |
| Info | `#2563EB` | `#60A5FA` |

### Gradients

| Name | Colors | Usage |
|---|---|---|
| Brand | `#7C3AED` → `#C084FC` | Tiêu đề, điểm nhấn |
| Dark Ambient | `#0D0D14` → `#25143D` | Hero Dark Mode |
| Light Ambient | `#FFFFFF` → `#EDE9FE` | Hero Light Mode |
| Sound Spectrum | `#7C3AED` → `#38BDF8` | Waveform, audio player |

Tỷ lệ phối màu tham khảo: 70% trung tính, 20% màu phụ, 10% màu thương hiệu. Không dùng gradient cho mọi thành phần; ưu tiên chữ dễ đọc.

### Sound Test colors

| Sound profile | Color | Đặc tính |
|---|---|---|
| Thocky | `#8B5CF6` | Trầm, dày |
| Creamy | `#EAB308` | Mượt, êm |
| Clacky | `#38BDF8` | Sáng, sắc |
| Poppy | `#F472B6` | Giòn, nảy |
| Silent | `#10B981` | Yên tĩnh |
| Clicky | `#F97316` | Rõ, đanh |

Đây là quy ước nhận diện của Kcapz, không phải tiêu chuẩn phân loại âm thanh. Luôn hiển thị nhãn chữ; không chỉ dùng màu để truyền tải thông tin. Các màu trên ưu tiên dùng cho waveform hoặc điểm nhấn, không mặc định dùng làm màu chữ.

## 3. CSS design tokens

```css
:root {
  color-scheme: light;
  --brand: #7C3AED;
  --primary: #7C3AED;
  --primary-hover: #6D28D9;
  --primary-foreground: #FFFFFF;
  --secondary: #EDE9FE;
  --accent: #A855F7;
  --background: #F8F9FC;
  --surface: #FFFFFF;
  --surface-hover: #F1F0F7;
  --border: #E2E4EC;
  --foreground: #18181B;
  --muted-foreground: #64748B;
  --success: #15803D;
  --warning: #B45309;
  --error: #DC2626;
  --info: #2563EB;
  --brand-gradient: linear-gradient(135deg, #7C3AED, #C084FC);
  --hero-gradient: linear-gradient(135deg, #FFFFFF, #EDE9FE);
  --sound-gradient: linear-gradient(90deg, #7C3AED, #38BDF8);
  --radius-button: 10px;
  --radius-card: 16px;
  --radius-banner: 24px;
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --font-heading: 'Be Vietnam Pro', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}

.dark {
  color-scheme: dark;
  --primary: #A78BFA;
  --primary-hover: #C4B5FD;
  --primary-foreground: #171020;
  --secondary: #2D2145;
  --accent: #C084FC;
  --background: #0D0D14;
  --surface: #171720;
  --surface-hover: #22222E;
  --border: #2C2C3A;
  --foreground: #F4F4F5;
  --muted-foreground: #A1A1AA;
  --success: #34D399;
  --warning: #FBBF24;
  --error: #F87171;
  --info: #60A5FA;
  --brand-gradient: linear-gradient(135deg, #8B5CF6, #C084FC);
  --hero-gradient: linear-gradient(135deg, #0D0D14, #25143D);
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-body);
}

.button-primary {
  background: var(--primary);
  color: var(--primary-foreground);
  border-radius: var(--radius-button);
  transition: background var(--transition-fast);
}
.button-primary:hover { background: var(--primary-hover); }
:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
```

## 4. Typography

| Role | Font | Weight | Size đề xuất |
|---|---|---|---|
| Hero H1 | Be Vietnam Pro | 700–800 | 36–56px |
| H2 | Be Vietnam Pro | 700 | 24–32px |
| H3 | Be Vietnam Pro | 600–700 | 18–24px |
| Body | Inter | 400 | 14–16px |
| Button / Label | Inter | 500–600 | 13–14px |
| Technical specs | JetBrains Mono | 400–500 | 12–14px |

Ưu tiên font có hỗ trợ tiếng Việt đầy đủ. Body line-height 1.5–1.65; heading 1.15–1.3.

## 5. Layout & components

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px.
- Button: radius 8–10px; chiều cao tối thiểu đề xuất 44px.
- Card: radius 12–16px; border 1px; shadow nhẹ.
- Banner: radius 20–24px.
- Icon: Lucide Icons, kích thước 16/20/24px.
- Animation: 150–250ms; tôn trọng `prefers-reduced-motion`.
- Container đề xuất: max-width 1440px; padding ngang 16px mobile, 24px tablet, 32px desktop.
- Responsive: mobile-first; card grid 1 cột mobile, 2 tablet, 3–4 desktop tùy nội dung.

### Header

Logo, điều hướng Bàn phím / Sound Lab, nút đổi theme. Có thể thêm tìm kiếm và so sánh nếu tính năng được triển khai.

### Hero

- Eyebrow: DISCOVER YOUR SOUND
- H1: Nghe chất âm. **Chọn chất phím.**
- Description: Nghe thử âm gõ, khám phá công nghệ và tìm chiếc bàn phím mang dấu ấn riêng của bạn.
- Primary CTA: Nghe thử âm thanh
- Secondary CTA: Khám phá bàn phím
- Hình ảnh bàn phím chất lượng cao, waveform làm điểm nhấn.

### Product card

Ảnh sản phẩm, tên model, layout, switch, nhãn sound profile, nút nghe thử và liên kết chi tiết. Chỉ hiển thị thông số và giá khi có dữ liệu đáng tin cậy.

### Sound Lab / Audio player

- Play/Pause, thanh tiến trình có thể tua, thời lượng và âm lượng.
- Waveform phản ánh dữ liệu âm thanh thực khi có thể; không trình bày đồ họa minh họa như dữ liệu đo lường.
- Trạng thái loading, playing, paused, ended, error và empty.
- Không tự phát âm thanh; ưu tiên một bản ghi phát tại một thời điểm.
- Hiển thị model bàn phím, switch, keycap, cấu hình ghi âm nếu có dữ liệu.
- Khi so sánh âm thanh, lưu ý điều kiện ghi âm và âm lượng có thể ảnh hưởng cảm nhận.

## 6. Theme behavior

Ưu tiên lựa chọn người dùng đã lưu, sau đó `prefers-color-scheme`; nếu không có tùy chọn thì dùng Dark Mode. Áp dụng class `.dark` trên phần tử `html`. Tránh flash sai theme khi tải trang. Đồng bộ logo với theme của website.

```html
<link rel="icon" type="image/png" href="/favicon-light.png" media="(prefers-color-scheme: light)">
<link rel="icon" type="image/png" href="/favicon-dark.png" media="(prefers-color-scheme: dark)">
```

Hai thẻ trên theo theme hệ điều hành. Nếu website có nút đổi theme độc lập, có thể cập nhật favicon bằng JavaScript theo theme đã chọn.

## 7. Accessibility & QA

- Mục tiêu WCAG AA: chữ thường tối thiểu 4.5:1, chữ lớn 3:1; kiểm tra từng cặp màu trong cả hai theme.
- Không dùng màu border trang trí làm dấu hiệu duy nhất cho input hoặc trạng thái tương tác.
- Hỗ trợ điều hướng bàn phím, focus rõ ràng, tên truy cập cho icon button.
- Ảnh sản phẩm có alt text; audio player có nhãn và điều khiển bằng bàn phím.
- Kiểm tra responsive, hover, focus, active, disabled, loading, error, empty states.
- Kiểm tra logo/favicon ở kích thước nhỏ, theme sáng/tối và chế độ giảm chuyển động.

## 8. Implementation notes

Tài liệu này tổng hợp định hướng đã đề xuất cho Kcapz và bổ sung quy ước layout, audio player, theme và accessibility để thuận tiện triển khai. Các kích thước và hành vi bổ sung là đề xuất, chưa phải yêu cầu sản phẩm đã xác nhận. Bảng màu chưa được kiểm thử trên website thực tế. Không giả định framework cụ thể; dùng semantic tokens thay vì hard-code màu trong từng component.
