# Thiết kế trang kiểm tra bàn phím Kcapz

## Ý định

Thêm một trang riêng để người dùng kiểm tra bàn phím cơ có phím nào không phản hồi. Người dùng chọn layout, gõ phím vật lý hoặc bấm phím trên sơ đồ, xem tiến độ và xóa kết quả để kiểm tra lại.

## Mục tiêu

- Có layout 60%, 65%, 75%, TKL và Fullsize.
- Mỗi layout hiển thị đúng tập phím phổ biến và trạng thái từng phím: chưa thử, đã nhận, đang nhấn.
- Nhận phím vật lý theo `KeyboardEvent.code`; không chặn thao tác nhập liệu khi người dùng đang focus vào input/select.
- Cho bấm phím trên sơ đồ để kiểm tra giao diện cảm ứng hoặc đánh dấu thủ công.
- Hiển thị số phím đã thử/tổng số phím; hỗ trợ xóa trạng thái và tạm dừng/tiếp tục.
- Điều hướng tới trang mới từ navbar và từ các lối vào công cụ hiện có.
- Hỗ trợ theme Kcapz hiện tại, responsive và điều hướng truy cập được.

## Ngoài phạm vi

- Không tuyên bố tự phát hiện phím hỏng; ứng dụng chỉ cho thấy phím chưa gửi sự kiện trong phiên kiểm tra.
- Không đọc scan-code đặc biệt mà trình duyệt không cung cấp, không kiểm tra rollover/N-key rollover.
- Không thay thế layout bàn phím hiện có trên trang chủ trong thay đổi này.

## Các cách tiếp cận đã cân nhắc

1. Mở rộng công cụ trên trang chủ thành một công cụ nhiều layout: ít điều hướng hơn nhưng làm khu vực trang chủ dài và ghép trạng thái kiểm tra vào landing page.
2. Tạo trang kiểm tra riêng, xây danh sách layout dùng chung và component sơ đồ bàn phím tương tác: luồng độc lập, dễ dùng trên điện thoại và thuận lợi thêm layout. **Chọn cách này** theo yêu cầu trang riêng và đề xuất đã được người dùng chấp thuận.
3. Vẽ sơ đồ bằng canvas: linh hoạt về hình dạng nhưng làm keyboard accessibility, focus và hit target khó hơn; không phù hợp với ứng dụng React hiện tại.

## Hành vi giao diện

- Route `/keyboard-test` có tiêu đề, mô tả ngắn và hướng dẫn bắt đầu.
- Bộ chọn layout gồm 60%, 65%, 75%, TKL và Fullsize; layout khởi đầu là 75%.
- Nút bắt đầu/tạm dừng bật hoặc tắt listener bàn phím; trạng thái phím ảo chỉ cập nhật khi đang kiểm tra.
- Phím nhận được sáng màu tím và tăng bộ đếm đúng một lần cho mỗi phím trong bộ layout đang chọn. Key repeat không tăng bộ đếm.
- Nhấn chuột/chạm vào một phím đánh dấu phím đó đã thử; trạng thái test không giả lập sự kiện phần cứng.
- Khi đổi layout, xóa bộ đếm và trạng thái nhấn để tránh giữ kết quả của sơ đồ cũ.
- Có nút xóa kết quả, thanh tiến độ và nhãn trạng thái dễ hiểu; sơ đồ co vừa màn hình nhỏ và hỗ trợ phím tab/enter.

## Cấu trúc đề xuất

- `app/keyboard-test/page.jsx`: route và metadata trang.
- `components/KeyboardTestPage.jsx`: trạng thái chạy, chọn layout, bộ đếm và hướng dẫn.
- `components/KeyboardLayout.jsx`: render các hàng phím semantic button theo cấu hình layout.
- `data/keyboard-layouts.js`: cấu hình key code, nhãn, độ rộng và hàng cho năm layout.
- `components/Nav.jsx`, `app/page.jsx`: thêm liên kết tới trang kiểm tra.
- `app/globals.css`: style responsive và theme cho route mới.
- Kiểm thử logic layout, sự kiện vật lý, key repeat, reset và đổi layout trong bộ kiểm thử sẵn có; nếu repo chưa có test runner, kiểm tra script trước rồi chọn cách xác minh không thêm dependency không cần thiết.

## Ràng buộc và quyết định của người triển khai

- Dùng Next.js App Router, React client component và CSS hiện hữu.
- Dùng `KeyboardEvent.code` để hỗ trợ vị trí phím ổn định giữa cách in ký tự khác nhau.
- Không yêu cầu quyền truy cập thiết bị, không gửi dữ liệu ra ngoài; kết quả chỉ tồn tại trong phiên trang.
- Bố cục và mã màu theo design system Kcapz hiện tại.

## Tiêu chí hoàn thành

- Người dùng có thể đổi qua đủ năm layout mà sơ đồ và tổng số phím tương ứng thay đổi.
- Gõ phím vật lý khi test đang bật làm sáng đúng phím và cập nhật bộ đếm; giữ phím không làm đếm lặp.
- Input/select không bị ảnh hưởng bởi listener; pause và reset hoạt động đúng.
- Test thủ công trên desktop và viewport mobile xác nhận không tràn ngang, thao tác được bằng chuột/cảm ứng và bàn phím.
