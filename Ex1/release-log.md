# Nhật ký bản 0.1

Link chạy: [Chờ điền sau khi deploy lên Render]
Dịch vụ dùng: Render (gói Free — Web Service, xem hướng dẫn tại `docs/deploy.md`)
Commit gắn tag v0.1: `85258c2` (nhánh `main`, tag `v0.1` gắn tại bản phát hành cùng `release-log.md`)

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 — Dữ liệu (`server/db.js`) | Đưa nền tảng Task 1 từ SS07 vào repo mới và kiểm tra lại schema + migration an toàn trên `server/data.db` sạch. | Chạy `npm run show:bookings` (2 lần), kiểm `PRAGMA table_info(bookings)` bằng `node -e`. | Đạt — có cột `equipment TEXT NOT NULL DEFAULT '[]'`, 3 lịch cũ (`id = 1, 2, 3`) giữ nguyên, chạy lần 2 không lỗi. | Bản nháp plan ở SS07 từng thiếu `NOT NULL` và backfill `NULL`; đã sửa trước khi code ở SS07, sang SS08 kiểm lại đạt. |
| Task 2 — API (`server/index.js`) | Kiểm tra lại toàn bộ endpoint `GET`, `POST`, `PATCH reschedule` với `equipment` hợp lệ, thiếu trường, sai kiểu và thiết bị lạ. | Gọi HTTP API tới `http://localhost:5191` (`GET /api/bookings`, `POST` `["Micro","Máy chiếu"]`, `POST` thiếu `equipment`, `POST` `["Tivi"]` / `"Máy chiếu"` / `null`, `PATCH reschedule`), kiểm `npm run show:bookings`. | Đạt — `["Micro","Máy chiếu"]` chuẩn hóa thành `["Máy chiếu","Micro"]`; thiếu trường mặc định `[]`; `"Tivi"` / sai kiểu trả `400` `{error: 'Thiết bị không hợp lệ'}`; đổi giờ giữ nguyên `equipment`. | Bản nháp plan ở SS07 từng thiếu check `!Array.isArray(equipment)` và `try/catch` khi parse cột DB; đã rà soát sửa vào plan trước khi viết code. |
| Task 3 — Màn hình Đặt phòng (`src/BookingForm.jsx`, `src/styles.css`) | Thêm state `equipment: []`, hiển thị 3 checkbox đúng thứ tự `Máy chiếu`, `Micro`, `Bảng trắng`, gửi kèm header `content-type: application/json`, reset về `[]` sau khi đặt thành công. | Mở `http://localhost:5190` -> **Đặt phòng**, kiểm tra 3 ô mặc định chưa chọn và căn hàng; đặt 1 lịch chọn `Micro` và `Máy chiếu`; đặt 1 lịch không chọn ô nào. | Đạt — 3 ô đúng thứ tự, không ô nào chọn sẵn; `POST /api/bookings` trả `201`, hiện `"Đã đặt phòng"`, checkbox tự reset về chưa chọn; 0 lỗi console/network. | CSS gốc có rule `input { display: block; width: 100%; }`, nếu không tách riêng rule cho `input[type='checkbox']` sẽ bị vỡ hàng; đã thêm `.equipment-option` hiển thị gọn cả desktop và mobile. |
| Task 4 — Màn hình Lịch của tôi (`src/MyBookings.jsx`, `src/styles.css`) | Hiển thị `<p className="booking-equipment">Cần: ...</p>` khi có thiết bị, ẩn khi rỗng; giữ nguyên thiết bị khi đổi giờ (`saveTimeChange`); chạy `npm run build`. | Mở **Lịch của tôi** kiểm các lịch cũ, lịch không thiết bị và lịch có thiết bị; bấm **Đổi giờ** (`09:00–10:00` -> `14:00–15:00`), reload trang và kiểm viewport `375x812`; chạy `npm run build`. | Đạt — lịch có thiết bị hiện đúng `Cần: Máy chiếu, Micro`, lịch cũ/không chọn không có dòng `Cần:`; sau **Đổi giờ** và reload vẫn giữ `Cần: Máy chiếu, Micro`; không tràn ngang ở `375x812`; `npm run build` pass. | Không lệch so với spec/plan; đã kiểm tra thêm giao diện ở kích thước điện thoại `375x812` để sẵn sàng bước kiểm trên điện thoại. |
| Chuẩn bị bản chạy thật (`package.json`, `server/index.js`, `docs/deploy.md`) | Dùng câu trong `prompt-deploy.txt`: gộp phục vụ `dist/` và `/api/*` trên một tiến trình Node (`npm run build` rồi `npm start`), đọc cổng từ `PORT`, viết `docs/deploy.md`. | Chạy `npm run build`, khởi động `$env:PORT=5299; npm start`, mở `http://localhost:5299` test luồng Phòng họp -> Đặt phòng -> Lịch của tôi -> Đổi giờ. | Đạt — giao diện và API chạy cùng một tiến trình Node trên cổng `5299`, 0 lỗi console, 0 request lỗi (13/13 request đạt). | `server/index.js` ban đầu nghe cứng cổng `5191` và `package.json` chưa có script `start` / `engines.node >= 22.13.0`; đã bổ sung để tương thích `node:sqlite` và biến `PORT` trên Render. |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| 1. Đặt lịch chọn Micro và Máy chiếu: thẻ hiện "Cần: Máy chiếu, Micro" | Đạt | [Chờ kiểm trên điện thoại sau khi deploy] |
| 2. Đặt lịch không chọn gì: thẻ không có dòng "Cần" | Đạt | [Chờ kiểm trên điện thoại sau khi deploy] |
| 3. Đổi giờ lịch ở tiêu chí 1: thẻ vẫn hiện đủ thiết bị | Đạt | [Chờ kiểm sau khi deploy] |
| 4. Gọi API với thiết bị "Tivi": bị từ chối, không có lịch mới | Đạt (`HTTP 400`, số lịch giữ nguyên `5 -> 5`) | [Chờ kiểm sau khi deploy] |
| 5. Các lịch có từ trước vẫn hiện bình thường | Đạt | [Chờ kiểm sau khi deploy] |

## Cách quay lại bản trước

- **Trên Render:** Mở trang Web Service trên Render Dashboard -> vào tab **Events** hoặc **Deploys** -> chọn bản deploy ổn định trước đó -> bấm **Rollback to this deploy** (hoặc **Redeploy** commit cũ).
- **Bằng Git:** Dùng `git log --oneline` và `git tag` để xác định commit/tag ổn định trước đó, chạy `git revert <commit-lỗi>` rồi `git push origin main` (hoặc checkout commit/tag ổn định để deploy lại), sau đó chạy kiểm tra lại bằng `npm run build` và `npm start`.

## Giới hạn người dùng thử cần biết

- Ứng dụng bản `0.1` chạy trên gói miễn phí (Render Free): dịch vụ sẽ **tự ngủ sau khoảng 15 phút** không có truy cập; lần truy cập lại đầu tiên có thể mất **khoảng 1 phút** để khởi động.
- Tệp cơ sở dữ liệu SQLite (`server/data.db`) lưu trên ổ đĩa tạm của dịch vụ miễn phí nên sẽ **bị mất khi dịch vụ ngủ, khởi động lại hoặc deploy lại**. Khi khởi động lại, dữ liệu sẽ **tự động quay về dữ liệu mẫu ban đầu** (3 phòng họp và 3 lịch đặt mẫu).
- Không nhập thông tin nhạy cảm vào bản thử nghiệm `0.1`.
