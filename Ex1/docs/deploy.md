# Hướng dẫn đưa ứng dụng lên mạng (Deploy bản 0.1)

## 1. Kiến trúc bản chạy thật (một tiến trình Node duy nhất)

- Lệnh `npm run build` dùng Vite đóng gói giao diện React vào thư mục `dist/`.
- Lệnh `npm start` chạy `node server/index.js`, vừa phục vụ API `/api/*`, vừa phục vụ các tệp tĩnh trong `dist/` trên cùng một cổng lấy từ biến môi trường `PORT` (nếu không đặt `PORT`, mặc định là `5191`).
- Yêu cầu Node.js `>= 22.13.0` (vì backend dùng `node:sqlite` tích hợp sẵn).

## 2. Chạy thử bản production ở máy

Mở terminal tại thư mục gốc của repo và chạy:

```powershell
npm install
npm run build
$env:PORT=4000; npm start
```

(Trên Linux/macOS: `PORT=4000 npm start`.)

Mở trình duyệt vào `http://localhost:4000` để kiểm tra cả giao diện và API trên cùng một cổng.

## 3. Các bước đưa lên Render (gói miễn phí)

1. Tạo tài khoản miễn phí tại [render.com](https://render.com) (khuyến nghị đăng nhập bằng GitHub). Không đưa mật khẩu, API key hay token dịch vụ vào repo, nhật ký hoặc ảnh chụp.
2. Tại Dashboard của Render, bấm **New +** -> **Web Service**.
3. Chọn kết nối repo GitHub chứa mã nguồn dự án (`AI-DRIVEN-SOFTWARE-SS08-Ex01`).
4. Điền cấu hình dịch vụ:
   - **Name**: tên dịch vụ bất kỳ (ví dụ `meeting-room-booking-v01`).
   - **Region**: chọn khu vực gần nhất (ví dụ `Singapore`).
   - **Branch**: `main`.
   - **Runtime**: `Node`.
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
5. Trong mục **Environment Variables**, thêm biến:
   - `NODE_VERSION` = `22.18.0` (đảm bảo Render dùng Node >= 22.13 để hỗ trợ `node:sqlite`).
   - Không cần tự đặt `PORT` vì Render tự cấp biến môi trường `PORT` cho tiến trình Node.
6. Bấm **Create Web Service** và chờ Render build + khởi động xong. Mở URL công khai do Render cấp (dạng `https://<ten-dich-vu>.onrender.com`) để kiểm tra.
7. Sau khi kiểm bản chạy trên mạng đạt, gắn tag `v0.1` vào đúng commit đã đưa lên (nếu chưa gắn):
   ```bash
   git tag v0.1
   git push origin v0.1
   ```

## 4. Giới hạn dữ liệu SQLite trên gói miễn phí

Theo tài liệu gói miễn phí của Render (`render.com/docs/free`, lưu ý kiểm tra lại điều kiện dịch vụ trước khi dùng):

- Dịch vụ miễn phí sẽ **tự ngủ sau khoảng 15 phút** không có truy cập; lần mở lại đầu tiên có thể mất **khoảng 1 phút** để khởi động.
- Ổ đĩa của gói miễn phí là **tạm thời (không lưu bền vững)**: tệp `server/data.db` sẽ **bị mất** mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy lại.
- Khi tiến trình khởi động lại, `server/db.js` sẽ tự tạo lại `server/data.db` với dữ liệu mẫu ban đầu (3 phòng họp: *Phòng Sen*, *Phòng Trúc*, *Phòng Mai* và 3 lịch đặt mẫu). Bản `0.1` chấp nhận dữ liệu quay về mẫu; cần thông báo rõ điều này cho người dùng thử.

## 5. Cách quay lại bản trước (Rollback)

### Cách 1: Quay lại trực tiếp trên Render
1. Mở dịch vụ trên Render Dashboard -> chọn tab **Events** hoặc **Deploys**.
2. Tìm bản deploy trước đó đã chạy ổn định.
3. Bấm **Rollback to this deploy** (hoặc **Redeploy** bản tương ứng) để dịch vụ chạy lại phiên bản trước.

### Cách 2: Quay lại bằng Git và deploy lại
1. Xem lịch sử commit và tag:
   ```bash
   git log --oneline -n 10
   git tag -l
   ```
2. Nếu muốn hoàn tác commit gần nhất mà vẫn giữ lịch sử sạch trên `main`:
   ```bash
   git revert <commit-can-hoan-tac>
   git push origin main
   ```
3. Hoặc nếu muốn đưa nhánh chạy về đúng một commit/tag ổn định trước đó, checkout commit/tag đó ra nhánh deploy (hoặc đặt tag mới) và push để Render build lại bản cũ, sau đó chạy lại `npm run build` / `npm start` để xác nhận.
