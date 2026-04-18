# Hướng dẫn cấu hình Firebase

## Bước 1: Tạo Firebase Project
1. Truy cập https://console.firebase.google.com/
2. Tạo project mới hoặc chọn project hiện có
3. Bật **Authentication** và **Firestore Database**

## Bước 2: Cấu hình Authentication
1. Trong Firebase Console → **Authentication** → **Sign-in method**
2. Bật **Email/Password** provider
3. Bật **Google** provider (nhập Project name và support email)
4. (Tùy chọn) Bật các provider khác như Facebook, GitHub

## Bước 3: Cấu hình Firestore Database
1. Vào **Firestore Database** → **Create database**
2. Chọn **Start in test mode** (cho development)
3. Đặt location cho database

## Bước 4: Lấy Firebase Config
1. Trong Firebase Console → **Project settings** (biểu tượng bánh răng)
2. Cuộn xuống phần **Your apps** → **Add app** → **Web app** (</>)**
3. Sao chép config object (apiKey, authDomain, projectId, etc.)

## Bước 5: Cập nhật config trong các file
Thay thế config trong các file sau:
- `admin.html`
- `login.html`
- `register.html`
- `index.html`

```javascript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-actual-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-actual-app-id"
};
```

## Bước 6: Cấu hình Firestore Security Rules
Trong Firebase Console → **Firestore Database** → **Rules**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Allow authenticated users to read/write products
    match /products/{productId} {
      allow read, write: if request.auth != null;
    }

    // Allow anyone to read products (for public access)
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Bước 7: Cấu hình Authentication Security Rules
Trong Firebase Console → **Authentication** → **Settings**:
- Đảm bảo Email/Password được bật
- Có thể cấu hình email verification

## Bước 8: Test
1. Mở `register.html` → Đăng ký tài khoản mới
2. Mở `login.html` → Đăng nhập với tài khoản vừa tạo
3. Kiểm tra Firebase Console → **Authentication** → **Users** để xem users
4. Thêm sản phẩm trong admin và kiểm tra Firestore

## 🔐 **Lưu ý bảo mật**
- **Rules trên cho phép tất cả** (dùng cho development)
- **Trong production**: Cần authentication và rules bảo mật nghiêm ngặt
- **Không commit API keys** lên Git - sử dụng environment variables
- **Bật email verification** cho production

## 📱 **Tính năng Firebase đã tích hợp**
- ✅ **Đăng ký tài khoản** với email/password
- ✅ **Đăng nhập bằng Google** (OAuth 2.0)
- ✅ **Đăng nhập/Đăng xuất** với Firebase Auth
- ✅ **Trạng thái authentication** tự động
- ✅ **Lưu trữ sản phẩm** trên Firestore
- ✅ **Đồng bộ dữ liệu** real-time
- ✅ **UI responsive** cho authentication

## 🚀 **Cách chạy**
1. Cấu hình Firebase theo hướng dẫn trên
2. Mở `index.html` trong browser
3. Đăng ký tài khoản → Đăng nhập → Truy cập admin để thêm sản phẩm