# Kim Oanh Shop

Bản thử giao diện thời trang nữ của Kim Oanh. Chạy độc lập bằng Vite, Tailwind CSS, Three.js, GSAP và Lucide. Phase 1 chỉ xử lý phía trình duyệt. Không cần PHP, database hoặc khóa API.

## Chạy thử

Dùng Node 22.12+ hoặc Node 24 với npm.

```sh
npm ci
npm run dev
```

## Kiểm tra bản production

```sh
npm run build
npx playwright install chromium
npm test
npm run preview
```

Playwright tự chạy máy chủ trên 127.0.0.1:4188 khi test. Đặt CHROME_PATH nếu dùng Chromium có sẵn. Kết quả build nằm trong dist và cần được phục vụ qua HTTP.

## Trải nghiệm

- Ba ảnh chiến dịch, sáu mẫu đồ. Vuốt ngang hoặc bấm mũi tên. Tìm kiếm nhận tiếng Việt không dấu.
- Lọc theo loại và cỡ, sắp xếp theo giá. Mở chi tiết để chuyển giữa ảnh mặc và ảnh treo. Mỗi mẫu có một màu. Chọn cỡ trước khi thêm vào túi.
- Yêu thích và túi lưu trên trình duyệt hiện tại. Thử thêm hai cỡ của cùng một mẫu rồi tải lại trang.
- Tủ đồ dùng mô-đun Three.js tải khi khách cuộn gần tới. Thanh kim loại và móc là hình học 3D. Ảnh WebP có nền trong suốt được phủ lên bề mặt cong. Chế độ giảm chuyển động hoặc thiếu WebGL sử dụng ảnh tĩnh và nút trước/sau.
- Phối đồ hiển thị ảnh người mẫu theo lớp phối cảnh. Chọn ảnh bên cạnh để đổi bộ, chọn ảnh giữa để xem chi tiết sản phẩm đang được giới thiệu.

## Phạm vi

Dữ liệu minh họa tại resources/js/catalog.js. Hình chiến dịch, ảnh mặc và ảnh treo là minh họa tạo bằng AI, có thể khác nhau về tiểu tiết. Thay bằng ảnh, thông số và giá đã xác nhận trước khi bán. Không có nhân vật rig, thử đồ 360°, đồng bộ kho, thanh toán hoặc gửi đơn. Laravel, Blade và Filament dành cho bước tích hợp tiếp theo. Bản demo bật noindex.

Logo từ bộ nhận diện Kim Oanh. Phông Be Vietnam Pro và bản rút gọn KO Serif từ Playfair Display đi kèm giấy phép OFL trong public/assets. Ảnh và video tham khảo gốc không có trong repo.

## Phase 1.1 và 1.2

- Menu Sản phẩm trên máy tính và menu thu gọn trên điện thoại. Kết hợp loại sản phẩm với màu, cỡ và khoảng giá. Nút + mở danh sách cỡ khả dụng ngay trong thẻ, chọn cỡ để thêm thẳng vào giỏ hàng.
- Kéo ngang trên thanh treo, chuyển sang ảnh người mẫu hoặc phóng to. Hiệu ứng túi giấy KO dùng các mặt CSS 3D, bóng CSS và GSAP. Khi chọn giảm chuyển động, trang bỏ hiệu ứng thêm hàng.
- Chọn **Xoay đầm 360°** trong tủ đồ hoặc mở chi tiết đầm nhung. Kéo ngang, dùng nút xoay hoặc phím mũi tên khi khung 3D có tiêu điểm. Quay lại chi tiết để tiếp tục với cỡ đã chọn.
- Mẫu GLB là ma-nơ-canh tĩnh mặc đầm, dựng theo tỷ lệ minh họa. Để xuất lại từ thư mục gốc, chạy `blender -b -P tools/dress.py` với Blender 4.3. Tệp kết quả nằm tại `public/assets/velvet.glb`. Các trang phục còn lại dùng ảnh.
- Chỉ tải GLB theo yêu cầu. Cảnh tủ đồ gộp lượt vẽ theo khung hình, giới hạn tỷ lệ điểm ảnh, giảm độ phân giải nếu hoạt ảnh chậm liên tiếp và dừng vẽ khi cuộn ra ngoài vùng hiển thị.

## Phase 1.3 — Trang mua sắm

Các địa chỉ dùng hash để hoạt động trên hosting tĩnh và khi đóng gói thành một HTML.

| Đường dẫn | Cách thử |
| --- | --- |
| #/san-pham | Lọc danh mục. Chọn ảnh để xem nhanh, chọn tên để mở trang riêng. |
| #/p/2 | Đổi ảnh, xoay mẫu đầm, chọn cỡ, lưu yêu thích hoặc thêm vào giỏ. |
| #/bo-suu-tap | Ba bộ sưu tập theo chủ đề. |
| #/lookbook | Sáu gợi ý phối đồ liên kết với sản phẩm tương ứng. |
| #/yeu-thich | Quản lý danh sách đã lưu trên trình duyệt. |
| #/gio-hang | Đổi cỡ, chỉnh số lượng hoặc xóa. Hai dòng cùng mẫu và cỡ sẽ được gộp. |
| #/dat-hang | Chỉ dùng thông tin giả lập. Phí giao thử 30.000 ₫, nhận tại cửa hàng 0 ₫. |
| #/gioi-thieu, #/cua-hang, #/chinh-sach | Giới thiệu, soạn lời nhắn để sao chép và thông tin mua hàng mẫu. |

Xác nhận thử làm trống giỏ hàng. Trang hoàn tất chỉ giữ số lượng, tổng tiền và cách nhận hàng trong bộ nhớ phiên trang. Không truyền biểu mẫu đi, không thu tiền, không tạo đơn thật. Địa chỉ, giờ mở cửa, kênh liên hệ, phí vận chuyển và quy định đổi trả phải được shop xác nhận trước khi ra mắt. Các URL phía máy chủ, SEO và nghiệp vụ đặt hàng thuộc giai đoạn tích hợp sau.

## Phase 2.0

Xem [hướng dẫn cài CMS, quản lý kho và API](backend/README.md). Bản Vite 3D vẫn chạy độc lập với dữ liệu mẫu.
