## Next Commerce – Nền tảng TMĐT toàn diện

Next Commerce là website thương mại điện tử được xây dựng bằng Next.js (App Router) kết hợp MongoDB. Dự án bao gồm đầy đủ tính năng dành cho khách hàng, quản trị viên, marketing và tích hợp thanh toán/ vận chuyển giả lập phù hợp cho thị trường Việt Nam.

## Công nghệ chính

- Next.js 16 App Router (TypeScript)
- MongoDB + Mongoose
- NextAuth (Credentials)
- Tailwind CSS v4
- Zustand, SWR, React Hook Form, Zod

## Cấu trúc chính

- `src/app` – App Router với trang khách hàng, tài khoản và admin
- `src/app/api` – API Route (REST) cho sản phẩm, đơn hàng, marketing...
- `src/components` – UI cho khách/ admin
- `src/lib` – Kết nối DB, helper auth, validate
- `src/models` – Mongoose Model

## Cài đặt & chạy dự án

1. Cài đặt dependencies:

```bash
npm install
```

2. Thiết lập biến môi trường (tạo file `.env.local` từ `env.example`):

```
MONGODB_URI=mongodb://localhost:27017/ecommerce
MONGODB_DB=next_ecommerce
NEXTAUTH_SECRET=thay_bang_chuoi_bao_mat
NEXTAUTH_URL=http://localhost:3000
JWT_SECRET=thay_bang_chuoi_khac
# SMTP_* nếu muốn gửi email
```

> MongoDB có thể chạy local hoặc Atlas. Khi dùng Atlas nhớ mở whitelist IP.

3. Khởi chạy server development:

```bash
npm run dev
```

Ứng dụng chạy tại `http://localhost:3000`.

## Tài khoản mặc định

Bạn có thể tự đăng ký tài khoản khách hàng qua giao diện. Để tạo tài khoản admin, sau khi đăng ký hãy cập nhật `role` trong MongoDB thành `admin`/`manager`.

## Tính năng nổi bật

- **Khách hàng**: Trang chủ, tìm kiếm, lọc, chi tiết sản phẩm, giỏ hàng, thanh toán, wishlist, quản lý đơn, địa chỉ.
- **Quản trị**: Dashboard doanh thu, quản lý sản phẩm, đơn hàng (cập nhật trạng thái), khách hàng, nội dung (CMS, blog, banner), mã giảm giá.
- **Marketing**: Flash sale, coupon, đăng ký nhận tin, SEO metadata.
- **Tích hợp giả lập**: Thanh toán COD/ chuyển khoản/ ví, API tính phí vận chuyển mẫu.
- **Kiểm thử bảo mật**: NextAuth (JWT session), bcrypt, phân quyền admin.

## Lệnh hữu ích

```bash
npm run dev      # chạy development
npm run build    # build production
npm run start    # chạy production (sau khi build)
npm run lint     # kiểm tra lint (eslint)
```

## Kiểm thử chức năng

- **Sản phẩm**: tạo sản phẩm từ admin (`/admin/products`), verify xuất hiện ở storefront.
- **Đơn hàng**: đặt thử đơn hàng với COD, kiểm tra admin `/admin/orders` cập nhật trạng thái.
- **Coupon**: tạo coupon ở `/admin/marketing`, áp dụng tại trang giỏ hàng/checkout.
- **Flash Sale**: tạo flash sale (Mongo seed/ admin) và xem tại `/flash-sale`.
- **Auth**: đăng ký, đăng nhập, đổi thông tin cá nhân/ địa chỉ, wishlist.

## Triển khai

- Build production: `npm run build`.
- Deploy trên Vercel/ bất kỳ môi trường Node 18+.
- Cần cấu hình biến môi trường giống `.env`.

## Đóng góp & mở rộng

- Thêm tích hợp cổng thanh toán thật (VNPay, MoMo...)
- Tích hợp dịch vụ vận chuyển thông qua API thực (GHN, GHTK...)
- Sử dụng hệ thống media (Cloudinary, S3) cho quản lý ảnh.
- Viết test (Jest/Playwright) cho các luồng chính.
