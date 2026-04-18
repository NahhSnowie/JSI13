# Fashion E-commerce Website

Trang web bán đồ thời trang với Firebase Authentication và Firestore Database.

## 🚀 Tính năng chính

### 👤 Authentication (Đăng nhập/Đăng ký)
- Đăng ký tài khoản mới với email/password
- Đăng nhập với tài khoản đã tạo
- **Đăng nhập bằng Google** (OAuth 2.0)
- Đăng xuất tự động
- Trạng thái authentication được lưu trữ

### 🛍️ Shopping (Mua sắm)
- Hiển thị danh sách sản phẩm từ Firebase
- Thêm sản phẩm vào giỏ hàng
- Giỏ hàng được lưu trong localStorage
- Giao diện responsive cho mobile/desktop

### 👨‍💼 Admin Panel (Quản trị)
- Thêm sản phẩm mới
- Chỉnh sửa sản phẩm hiện có
- Xóa sản phẩm
- Đồng bộ dữ liệu real-time với Firebase

## 📁 Cấu trúc file

```
/
├── index.html          # Trang chủ
├── login.html          # Trang đăng nhập
├── register.html       # Trang đăng ký
├── admin.html          # Trang quản trị
├── css/
│   ├── dnDK.css        # CSS chung
│   ├── index.css       # CSS trang chủ
│   └── admin.css       # CSS admin
├── script/
│   ├── home.js         # Logic trang chủ
│   ├── login.js        # Logic đăng nhập
│   ├── register.js     # Logic đăng ký
│   ├── admin.js        # Logic admin
│   └── shop.js         # Logic shop
└── FIREBASE_SETUP.md   # Hướng dẫn cấu hình Firebase
```

## 🛠️ Công nghệ sử dụng

- **HTML5** - Cấu trúc trang web
- **CSS3 + Bootstrap** - Styling và responsive design
- **JavaScript ES6+** - Logic frontend
- **Firebase Authentication** - Xác thực người dùng
- **Firebase Firestore** - Cơ sở dữ liệu
- **FontAwesome** - Icons

## ⚙️ Cài đặt và chạy

### 1. Clone repository
```bash
git clone <repository-url>
cd final
```

### 2. Cấu hình Firebase
- Làm theo hướng dẫn trong `FIREBASE_SETUP.md`
- Thay thế config Firebase trong các file HTML

### 3. Mở trang web
- Mở `index.html` trong browser
- Đăng ký tài khoản → Đăng nhập → Thêm sản phẩm trong admin

## 🔧 Development

### Thêm sản phẩm mẫu
1. Mở `admin.html`
2. Đăng nhập với tài khoản admin
3. Thêm sản phẩm mới qua form

### Test authentication
1. Đăng ký tài khoản mới
2. Đăng nhập với tài khoản đó
3. Kiểm tra trạng thái trong Firebase Console

## 📱 Responsive Design

Website được thiết kế responsive cho:
- Desktop (1024px+)
- Tablet (768px - 1023px)
- Mobile (< 768px)

## 🔐 Bảo mật

- Firebase Authentication cho user management
- Firestore Security Rules cho data access
- Client-side validation cho forms
- Không lưu trữ sensitive data trong localStorage

## 🚀 Deployment

1. Build và optimize assets
2. Cấu hình Firebase hosting
3. Deploy lên Firebase Hosting hoặc hosting service khác

## 📝 License

MIT License - sử dụng tự do cho mục đích học tập và thương mại.

## 🤝 Contributing

1. Fork project
2. Tạo feature branch
3. Commit changes
4. Push và tạo Pull Request

## 📞 Support

Nếu có vấn đề, vui lòng tạo issue trên GitHub hoặc liên hệ developer.