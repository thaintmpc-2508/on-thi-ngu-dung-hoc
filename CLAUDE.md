# Web ôn thi Ngữ dụng học

Web tĩnh cho một người dùng, ôn thi tự luận. Thi lúc 14:00 ngày 31/12/2026 (giờ Việt Nam), nên ưu tiên chạy được sớm và ổn định hơn là nhiều tính năng. Giao diện tiếng Việt. Người dùng có thể học bằng điện thoại.

## Dữ liệu

- `data/noi-dung.js`: gán `window.NOI_DUNG`, nạp bằng thẻ `<script>`, chạy được cả khi mở file trực tiếp.
- `data/noi-dung.json`: cùng nội dung. Sửa nội dung thì sửa cả hai file.
- Không tự viết lại hoặc bịa thêm nội dung học thuật. Thấy chỗ sai thì báo người dùng.

Cấu trúc:

- `thi`: thời điểm thi (ISO). `ghi_chu`: giải thích viết tắt nguồn DC, CS, Y.
- `ke_hoach[]`: `{khi, viec}`
- `khung_phan_b[]`: `{buoc, noi_dung}`
- `cau_hoi[]` (13 câu, id `c01`–`c13`):
  - `ten`, `trong_tam` (6 câu dễ ra phần ứng dụng), `uu_tien` (chỉ dùng trong tài liệu ôn), `nguon`
  - `phan_a`: `cau_hoi`, `y_chinh[] {tieu_de, noi_dung}`, `meo_nho`, `loi_hay_gap`
  - `phan_b`: `de`, `goi_y[]`, `dap_an`, `tieu_chi[]`
  - `luyen_nhanh[]`: `{hoi, dap}`
- `de_tong_hop`: `{de, goi_y[], dap_an, tieu_chi[]}`
- `cap_de_nham[]`: `{a, b, khac}`
- `thuat_ngu[]`: `{vi, en}`

Định dạng chữ: `**…**` là in đậm. Trong `phan_a.y_chinh[].noi_dung`, chữ in đậm cũng là từ khóa để đục lỗ. `\n\n` tách đoạn, `\n` xuống dòng, dòng bắt đầu bằng `- ` là gạch đầu dòng. Escape HTML trước khi chuyển định dạng.

## Cách web được làm

HTML, CSS, JavaScript thuần, không build, không máy chủ, không tài khoản.

- `index.html`: khung trang, thanh điều hướng, hộp hỏi.
- `css/style.css`: token màu, bo góc, bóng nằm ở `:root` theo design spec (nền vàng nhạt `#FFFFC5`, chỉ có bản sáng). Không viết mã màu ngoài `:root`.
- `js/hinh.js`: 13 hình minh họa SVG. `js/app.js`: vẽ trang theo `#hash` (`#c05`, `#c05-dien`, `#c05-viet`, `#c05-b`, `#on-bai`, `#thi-thu`, `#tra-nhanh`, `#tong-hop`).
- `data/khoi-dong.js`: câu hỏi nhanh cho mỗi chủ đề.
- `data/loi-nhan.js`: lời nhắn hiện khi đánh dấu "Đã chắc", để trống thì hiện câu mặc định.
- Tiến độ và bài viết lưu bằng `localStorage`, tiền tố `ndh:`. Giữ nguyên tên khóa khi sửa.

## Điều hướng

Chỉ một menu 3 mục: Ôn bài, Thi thử, Tra nhanh. Trong mỗi câu là 4 bước nối tiếp: Đọc, Điền từ, Viết lại, Ứng dụng. Không thêm lớp tab hay menu khác.

## Ràng buộc

- Không linh vật, không emoji làm icon.
- Đường dẫn tương đối, vì web nằm ở `/<ten-repo>/`.
- Không đặt khóa API trong web. Giữ `<meta name="robots" content="noindex, nofollow">`.
- Không đưa file PDF hoặc bản OCR giáo trình vào repo: đó là toàn văn sách có bản quyền và GitHub Pages là công khai.

## Đưa lên GitHub Pages

Đẩy lên nhánh `main`, vào Settings → Pages → Deploy from a branch → `main` / `(root)`.
