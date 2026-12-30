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
