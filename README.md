# E-Commerce Web Application (Shopping Site)

Dự án Website mua sắm trực tuyến (E-Commerce) được xây dựng trên nền tảng Node.js, Express, MongoDB (Mongoose) và EJS template engine. Website có thiết kế hiện đại lấy cảm hứng từ Lazada, tích hợp đầy đủ tính năng dành cho khách hàng mua sắm và trang quản trị (Admin Dashboard) để quản lý cửa hàng.

---

## 🚀 Các Tính Năng Chính

### 1. Phân hệ Khách hàng (Client Side)
* **Trang chủ & Danh mục:** Hiển thị banner khuyến mãi, tự động tính số lượng sản phẩm trong mỗi danh mục, phân chia danh mục sản phẩm trực quan.
* **Tìm kiếm & Bộ lọc:** Tìm kiếm sản phẩm thông minh theo từ khóa (hỗ trợ regex không phân biệt chữ hoa/thường).
* **Chi tiết Sản phẩm:** 
  * Hiển thị hình ảnh sản phẩm lớn cùng các ảnh thu nhỏ đại diện.
  * Hiển thị giá khuyến mãi (sale price) kèm phần trăm giảm giá trực quan.
  * Hiển thị thông tin vận chuyển, chính sách đổi trả.
* **Đánh giá & Nhận xét sản phẩm (Product Reviews):**
  * Đánh giá theo số sao (1-5 sao) và bình luận nội dung.
  * Hỗ trợ đăng tải hình ảnh thực tế của sản phẩm (tối đa 3 ảnh).
  * **Ràng buộc bảo mật:** Chỉ những khách hàng đã đăng nhập và đã từng mua sản phẩm đó thành công mới được quyền gửi đánh giá.
* **Giỏ hàng (Shopping Cart):** Thêm sản phẩm, xóa sản phẩm, và cập nhật số lượng trực tiếp bằng Ajax/jQuery.
* **Thanh toán & Đặt hàng:** Hỗ trợ nhập thông tin giao hàng, chọn hình thức thanh toán (COD hoặc ATM/Chuyển khoản).
* **Quản lý Tài khoản:** Đăng ký, đăng nhập và cập nhật thông tin cá nhân (Profile) kèm hình đại diện (Avatar).

### 2. Phân hệ Quản trị (Admin Side - `/admin`)
* **Tổng quan (Dashboard):** Thống kê nhanh tình trạng hệ thống.
* **Quản lý Danh mục (Categories Management):** Thêm mới, chỉnh sửa thông tin danh mục, hỗ trợ xóa mềm (`isDeleted`).
* **Quản lý Sản phẩm (Products Management):** 
  * Đăng tải sản phẩm mới kèm hình ảnh sản phẩm.
  * Thiết lập giá gốc, giá khuyến mãi, phần trăm giảm giá.
  * Tích hợp công cụ soạn thảo mô tả chi tiết sản phẩm.
* **Quản lý Đơn hàng (Orders Management):** Xem danh sách đơn hàng chi tiết, theo dõi tổng tiền, cập nhật trạng thái đơn hàng (Đã thanh toán, Đang giao, Đã giao, Hủy đơn).
* **Quản lý Người dùng (Users Management):** Quản lý danh sách thành viên, cập nhật thông tin tài khoản, phân quyền vai trò (Admin, Stocker, Customer) hoặc khóa tài khoản.

---

## 🛠️ Công Nghệ Sử Dụng

* **Backend:** Node.js, Express.js
* **Database:** MongoDB, Mongoose ORM
* **Authentication:** Passport.js (Local Strategy), Session & Cookie-parser
* **Template Engine:** EJS (Embedded JavaScript templates)
* **File Uploads:** Multer (xử lý đăng tải hình ảnh sản phẩm, ảnh đánh giá, ảnh avatar)
* **Frontend styling:** Bootstrap v2, FontAwesome, jQuery, Custom Modern CSS (`modern-client.css` với variables và hiệu ứng mượt mà)

---

## 📁 Cấu Trúc Thư Mục Dự Án

```text
├── _database/             # Chứa dữ liệu database mẫu (nếu có)
├── constants/             # Định nghĩa các hằng số hệ thống (trạng thái đơn hàng, v.v.)
├── models/                # Định nghĩa các Schema Mongoose (User, Product, Category, Order, Review)
├── modules/               # Các module phụ trợ (Passport auth, Giỏ hàng, Tự động tăng ID)
├── public/                # Thư mục chứa tài nguyên tĩnh
│   ├── css/               # Giao diện stylesheet (bao gồm modern-client.css)
│   ├── js/                # Các file Javascript client-side
│   └── upload/            # Nơi lưu trữ hình ảnh tải lên từ người dùng và admin
├── routes/                # Xử lý các API Endpoints và điều hướng trang
│   ├── admin.js           # Router điều hướng chung của trang admin
│   ├── admin-*.js         # Các router quản lý thực thể phía admin
│   ├── index.js           # Router trang chủ, giỏ hàng, tìm kiếm, đánh giá sản phẩm
│   └── user.js            # Router đăng ký, đăng nhập, trang cá nhân
├── views/                 # Chứa các file giao diện EJS
│   ├── admin/             # Các view dành cho trang quản trị
│   ├── site/              # Các view dành cho khách hàng
│   └── error.ejs          # Giao diện hiển thị lỗi
├── config.js              # Cấu hình cổng chạy ứng dụng, DB connection string và khóa Session
├── index.js               # Entry point - Khởi chạy Server
└── package.json           # Danh sách các dependencies và scripts
```

---

## 💻 Hướng Dẫn Khởi Chạy Dự Án

### Yêu Cầu Hệ Thống
* Đã cài đặt **Node.js** (Khuyên dùng v14 trở lên).
* Đã cài đặt và đang chạy **MongoDB Server** cục bộ tại máy tính (`mongodb://localhost:27017`).

### Các Bước Cài Đặt

1. **Tải mã nguồn về máy và chuyển vào thư mục dự án.**
2. **Cài đặt các gói phụ thuộc (Dependencies):**
   ```bash
   npm install
   ```
3. **Cấu hình Cơ sở dữ liệu:**
   * Mở file `config.js` ở thư mục gốc.
   * Chỉnh sửa chuỗi kết nối MongoDB tại `database.connection` nếu bạn sử dụng thông tin kết nối khác:
     ```javascript
     database: {
       connection: 'mongodb://localhost:27017/shopping',
       option: {
         useMongoClient: true,
         autoIndex: false
       }
     }
     ```
4. **Khởi chạy ứng dụng:**
   * Run ở chế độ production / thông thường:
     ```bash
     npm start
     ```
   * Server sẽ khởi chạy tại cổng **3000** (hoặc cổng bạn cấu hình trong `config.js`).
5. **Truy cập ứng dụng:**
   * Mở trình duyệt và truy cập: [http://localhost:3000/](http://localhost:3000/)
