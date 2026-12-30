# Kim Oanh · Quản lý sản phẩm và kho

Laravel 13 và Filament 5. Dùng PHP 8.4, Composer 2, intl, mbstring, XML/DOM, fileinfo, zip và PDO SQLite hoặc MySQL. Cho phép PHP ghi vào storage và bootstrap/cache. Máy chủ web chỉ trỏ tới backend/public.

## Cài mới từ thư mục gốc

Chỉ sao chép .env và tạo khóa khi cài mới. Giữ nguyên khóa hiện có khi nâng cấp.

```sh
cd backend
composer install
php -r "copy('.env.example', '.env');"
php artisan key:generate
php -r "touch('database/database.sqlite');"
php artisan migrate
php artisan storage:link
php artisan shop:admin admin@example.com
php artisan serve
```

Thay email bằng email quản trị của bạn. Nhập mật khẩu từ 12 ký tự khi được hỏi. Với MySQL, tạo cơ sở dữ liệu trước, bỏ bước tạo tệp SQLite và đặt DB_CONNECTION=mysql cùng các biến DB_ trong .env trước khi migrate. Khi triển khai, đặt APP_ENV=production, APP_DEBUG=false và APP_URL đúng tên miền HTTPS.

Ở môi trường local, có thể chạy `php artisan db:seed` trong backend để thử 6 sản phẩm, 17 biến thể và một đợt đặt trước. Giữ thư mục ../public/assets để sao chép ảnh mẫu. Số tồn ban đầu bằng 0.

## Quy trình tại cửa hàng

1. Mở http://127.0.0.1:8000/admin/login. Tạo danh mục, thêm sản phẩm và ảnh, giữ bản nháp trong lúc nhập liệu.
2. Tạo một SKU riêng cho mỗi tổ hợp màu và cỡ. Kiểm tra mã trước khi lưu vì mã không sửa được.
3. Dùng “Nhập / xuất” để ghi số lượng và lý do. Kiểm tra lịch sử để đối chiếu người thao tác, biến động và số dư. Hệ thống từ chối xuất vượt tồn.
4. Nếu nhận gom hàng, chọn SKU, thời gian mở và chốt, hạn mức và ngày dự kiến về. Tính ngày theo giờ Việt Nam, bao gồm cả ngày mở và ngày chốt.
5. Bật danh mục, biến thể và xuất bản sản phẩm. Kiểm tra tại http://127.0.0.1:8000/.

## Dữ liệu công khai

- GET /api/products?page=1 trả tối đa 24 sản phẩm mỗi trang.
- GET /api/products/{slug} trả chi tiết sản phẩm.
- Ưu tiên hàng có sẵn, sau đó đến đợt đặt trước còn mở có ngày về sớm nhất, cuối cùng là tạm hết hàng. Số tồn nội bộ được giữ riêng.

Trang Laravel đọc dữ liệu CMS. Bản Vite 3D ở thư mục gốc vẫn dùng dữ liệu mẫu. Chưa nhận đơn thật, giữ hàng hay trừ hạn mức theo đơn.

Chạy `composer test` trong backend để kiểm tra trên SQLite trong bộ nhớ.
