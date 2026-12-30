# KO Muse 01 · Đầm nhung đỏ

Bản thử riêng cho nhóm thiết kế. Chưa có nhân vật Humanoit trong repo. Không thay đổi trang bán hàng hoặc dữ liệu CMS.

## Khởi chạy từ repo shop

Chạy `npm run humanoit` trong terminal riêng ở thư mục gốc. Cần Git, Node 22.12 trở lên và npm. Lệnh lấy Humanoit 1.7.0 theo commit cố định, cài bên ngoài repo trong thư mục người dùng `.kim-oanh/studio`. Lần đầu cần mạng và khoảng 86 MB dữ liệu nhân vật ngoài mã nguồn và thư viện. Bạn đọc và tự trả lời hộp thoại điều khoản trên máy mình. Không có cơ chế tự chấp thuận.

Đợi thông báo khởi động rồi mở [Petite](http://localhost:5848/editor?preset=asian). Lưu dự án và xuất **Export → Rigged model GLB** sau khi đã chỉnh nhân vật và trang phục. Đọc thông báo riêng về quyền xuất nếu xuất hiện. Lưu GLB ngoài repo. Tắt bằng Ctrl+C. Chạy lại lệnh để dùng bản editor đã dựng.

## Chuẩn bị nhân vật theo cách thủ công

1. Cài [Humanoit](https://github.com/azakhary/humanoit) trong thư mục riêng với Node 22.12 trở lên. Chạy `npm ci`, `npm run setup:local`. Đọc [điều khoản nhà phát hành](https://www.unrealengine.com/eula/unrealengine) trước khi quyết định tải dữ liệu. Giữ thư mục tài nguyên và dự án nhân vật bên ngoài repo shop.
2. Sau khi thiết lập, chạy `npm run dev` ở Humanoit. Tạo dự án Petite, chọn Body → Params. Mục tiêu là người mẫu nữ trưởng thành cao khoảng 168 cm, tóc nâu đen uốn nhẹ, tư thế đứng thẳng, tay thả cách hông để nhìn rõ eo.
3. Dùng ảnh đầm nhung đỏ làm tham chiếu. Kiểm tra cổ vuông, tay dài, eo ôm và chân váy xòe dưới gối. Cần dựng hoặc nhập trang phục phù hợp. Companion cần thiết cho mô phỏng vải. Lưu dự án có thể chỉnh sửa trước khi xuất.
4. Xuất Rigged model dạng GLB nhúng ảnh, mặt trước hướng +Z, trục đứng +Y. Chỉ dùng tệp tin cậy. Kiểm tra [quyền của từng thành phần](https://github.com/azakhary/humanoit/blob/main/LICENSES.md) trước khi công bố hoặc phân phối GLB.

## So sánh trên máy

Tại thư mục gốc shop, chạy `npm ci` rồi `npm run dev`. Mở đường dẫn /muse.html trên địa chỉ Vite in ra. Trang này không nằm trong bản build mặc định.

- Trang tự hiển thị hai góc đối diện của cùng ma-nơ-canh. Chọn GLB tối đa 30 MB để thay khung phải bằng nhân vật. Tệp chỉ dùng cho phiên xem hiện tại cho đến khi bạn bấm lưu thử.
- Kéo ngang hoặc dùng ba nút góc nhìn. Hai mẫu được căn theo chiều cao để so phom, không đo được số đo thực tế.
- Kiểm tra đường cổ, nếp vải, tóc xuyên vai, tay xuyên váy và bóng sáng ở cả ba góc. Ghi dung lượng, thời gian hiện hình và độ mượt trên điện thoại thật trước khi tích hợp.
- Chạy `node tools/check-muse.mjs` với Chromium của Playwright hoặc đặt CHROME_PATH. Bài kiểm tra dùng lại velvet.glb làm dữ liệu thử, chưa đánh giá chất lượng hay hiệu năng của KO Muse.

## Dùng thử trong cửa hàng trên máy

1. Chạy `npm run dev`. Mở `/muse.html` trên cùng địa chỉ và cổng với cửa hàng.
2. Chọn GLB đã mặc đúng bộ đầm. Kiểm tra ba góc, sau đó bấm **Dùng thử trên trang đầm** và **Xoay 360°**. Tệp chứa nhân vật và trang phục, trang web không tự mặc đầm cho một GLB bất kỳ.
3. Trình duyệt lưu riêng một bản trong IndexedDB cho sản phẩm đầm nhung. Tải lại trang vẫn dùng mẫu vừa lưu. Đổi tên máy chủ, cổng, trình duyệt hay hồ sơ người dùng sẽ dùng kho khác.
4. Để quay về ma-nơ-canh, mở **Đổi hoặc xóa mẫu** rồi **Xóa mẫu đã lưu**. Nếu trình duyệt chặn lưu trữ hoặc tệp lỗi, cửa hàng dùng mẫu mặc định.
5. Bản build production không đọc bản thử. Không đặt GLB riêng trong public, dist hoặc Git. Chỉ công bố tài nguyên sau khi kiểm tra quyền cho từng thành phần.
