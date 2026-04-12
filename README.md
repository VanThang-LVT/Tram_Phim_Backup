# Trạm Phim - Movie Booking System 🎬

Trạm Phim là một ứng dụng đặt vé xem phim trực tuyến hiện đại, bao gồm đầy đủ tính năng dành cho khách hàng và quản trị viên.

## 🚀 Tính năng chính

### Dành cho Khách hàng
- **Xem phim & Lịch chiếu**: Tra cứu danh sách phim đang chiếu, sắp chiếu và lịch chiếu theo ngày.
- **Đăt vé & Chọn ghế**: Giao diện chọn ghế thời gian thực, trực quan.
- **Thanh toán VietQR**: Tích hợp thanh toán QR Code qua SePay.
- **Thông báo Email**: Nhận vé xem phim qua email (Brevo) sau khi thanh toán thành công.
- **Quản lý tài khoản**: Đăng ký, đăng nhập (Google Login) và xem lịch sử đặt vé.

### Dành cho Quản trị viên
- **Dashboard**: Thống kê doanh thu, số lượng vé và phim.
- **Quản lý Phim**: Thêm, sửa, xóa phim và cập nhật trạng thái (Now Showing, Upcoming).
- **Quản lý Suất chiếu**: Linh hoạt tạo suất chiếu theo phòng và định dạng (2D, 3D...).
- **Quản lý Phòng & Ghế**: Cấu hình sơ đồ ghế và bảo trì ghế.
- **Báo cáo**: Xuất báo cáo doanh thu chi tiết.

## 🛠 Công nghệ sử dụng

### Backend
- **Java 17 / Spring Boot 3**
- **Spring Data JPA / MySQL** (Aiven Cloud)
- **Spring Security & JWT** (Bảo mật & Authentication)
- **Java Mail Sender** (Tích hợp Brevo SMTP)

### Frontend
- **React / TypeScript**
- **Vite** (Build tool)
- **Tailwind CSS** (UI/UX Styling)
- **React Router Dom** (Routing)

## 📦 Hướng dẫn cài đặt

### 1. Cấu hình Backend
- Di chuyển vào thư mục `BE_TramPhim`.
- Sao chép `src/main/resources/application.properties` và cấu hình các biến môi trường (Environment Variables) như:
  - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
  - `BREVO_USERNAME`, `BREVO_PASSWORD`, `MAIL_FROM`
  - `SEPAY_API_KEY`, `BANK_ACCOUNT_NUMBER`

### 2. Cấu hình Frontend
- Di chuyển vào thư mục `FE_TramPhim/cineaura-login/cineaura-login`.
- Tạo file `.env` từ `.env.example`.
- Điền các thông số:
  - `VITE_API_BASE_URL`: URL của Backend.
  - `VITE_GOOGLE_CLIENT_ID`: Google Client ID.

## 🛡 Bảo mật
Dự án được cấu hình để bảo mật thông tin nhạy cảm qua biến môi trường. Vui lòng **không bao giờ** commit các file `.env` lên GitHub.

---
© 2026 Trạm Phim Team.
