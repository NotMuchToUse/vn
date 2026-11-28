# SuperSports

Nền tảng cửa hàng giày thể thao phát triển bằng Vue 3, Vite 8, Tailwind CSS v4 và API demo `json-server-auth` trong thư mục `db`.

## Chạy dự án

Chạy API và giao diện trong hai terminal riêng:

Terminal 1 — API:

```sh
cd db
npm install
npm run dev
```

Terminal 2 — giao diện:

```sh
cd vuejs
npm install
npm run dev
```

API chạy tại `http://127.0.0.1:3000`; client mặc định kết nối tới địa chỉ này. Để đổi địa chỉ API, đặt `VITE_API_BASE_URL` trước khi chạy Vite.

## Chức năng hiện có

- Trang chủ với carousel banner, nhóm ưu đãi, các slider sản phẩm, danh mục và thương hiệu.
- Danh sách sản phẩm với tìm kiếm, lọc và phân trang; trang chi tiết hỗ trợ chọn biến thể và thêm vào giỏ.
- Giỏ hàng được lưu trong `localStorage`; đăng nhập/đăng ký kết nối API mẫu.
- Admin dashboard có số liệu tổng quan, biểu đồ đơn hàng 7 ngày, đơn gần đây và cảnh báo tồn kho.
- Quản lý sản phẩm, danh mục, thương hiệu, tài khoản và đơn hàng; các danh sách hỗ trợ tìm kiếm, lọc và phân trang.
- Cài đặt cửa hàng cho nhận diện, màu sắc, liên hệ, chính sách, banner và thứ tự/hiển thị section trang chủ.
- Trang chính sách và liên hệ lấy nội dung từ cài đặt cửa hàng.
- Header điều hướng desktop/mobile, trạng thái tài khoản và số lượng sản phẩm trong giỏ.

Các route chính: `/`, `/products`, `/products/:id`, `/cart`, `/policies`, `/contact`, `/login`, `/register`, `/admin`, `/admin/products`, `/admin/categories`, `/admin/brands`, `/admin/users`, `/admin/orders` và `/admin/settings`.
Trang cài đặt là page builder theo cấu hình có sẵn (nội dung, banner, màu và section), chưa phải trình kéo-thả tự do. Form liên hệ chỉ là giao diện vì API chưa có endpoint lưu yêu cầu; hotline, email và địa chỉ khởi tạo để trống cho đến khi được cập nhật.

Quản lý tài khoản không hiển thị mật khẩu và không cho đổi vai trò; tài khoản đang đăng nhập không thể tự xóa. Đơn hàng được tạo qua luồng checkout phía khách, còn admin xem chi tiết, cập nhật trạng thái và xóa đơn.

> **Lưu ý bảo mật:** Đây là ứng dụng demo dùng `json-server-auth`; kiểm tra quyền admin hiện là bảo vệ luồng giao diện, không thay thế authorization phía server. Không dùng cấu hình này làm hệ thống quản trị production nếu chưa bổ sung xác thực và phân quyền an toàn ở backend.

## Kiến trúc MVC

```text
src/
├── models/                  # API repositories và localStorage state
│   ├── ProductModel.js
│   ├── CategoryModel.js
│   ├── CartModel.js
│   ├── AuthModel.js
│   └── OrderModel.js
│   ├── AdminModel.js
│   └── StoreSettingsModel.js
├── controllers/             # Vue composables điều phối nghiệp vụ
├── views/
│   ├── components/
│   │   ├── layout/           # Header, footer, admin navigation
│   │   ├── home/             # Các section trang chủ
│   │   ├── product/          # Thẻ sản phẩm và bộ lọc
│   │   └── ui/               # Các primitive giao diện dùng lại
│   └── pages/                # Trang client và admin
├── lib/
│   ├── httpClient.js        # Fetch wrapper và Bearer token
│   └── utils.js
├── router/
├── App.vue
└── main.js
```

Models là nơi truy cập API/localStorage; Controllers kết nối nghiệp vụ với View; Views chỉ nhận state và handlers từ Controllers. Khu vực quản trị dùng `AdminModel.js` và `StoreSettingsModel.js` cho dữ liệu quản trị và cài đặt cửa hàng.

## Dữ liệu demo

[`../db/db.json`](../db/db.json) có 14 sản phẩm qua 4 danh mục, 10 thương hiệu và các banner. Tài khoản quản trị có email `admin@supersports.vn`; mật khẩu đã được lưu dưới dạng bcrypt hash, không lưu bản rõ trong tệp dữ liệu. `AuthModel.register` gửi role `user` cho tài khoản đăng ký mới.

## Kiểm tra production build

```sh
npm run build
```
