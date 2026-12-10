# Lễ hội Mục đồng Phong Lệ

Website nhiều trang giới thiệu Lễ hội Mục đồng làng Phong Lệ (phường Hòa Xuân, TP Đà Nẵng), sản phẩm dự thi của học sinh.

Xem trực tuyến: https://dangthanhphuoc.github.io/lehoimucdong/

## Các trang
| Trang | Nội dung |
|---|---|
| `index.html` | Trang chủ: giới thiệu, số liệu chính, ô dẫn tới các chuyên mục |
| `nguon-goc.html` | Truyền thuyết Cồn Thần, làng Phong Lệ, Đình Thần Nông, dòng thời gian, ý nghĩa |
| `nghi-le.html` | Diễn trình, vai trò trùm mục, lời xướng, cờ, kiệu, lễ vật, lễ hội xưa và nay |
| `phan-hoi.html` | Trò chơi dân gian, bài chòi, hò đối đáp, đêm hát mục đồng |
| `ban-do.html` | Bản đồ số 6 điểm: tranh có điểm chạm, thuyết minh, thu âm, mã QR |
| `thu-vien.html` | Thư viện tranh phóng to, xem thử ảnh thực địa của nhóm |
| `thu-tai.html` | Game trắc nghiệm 22 câu, huy hiệu, giấy chứng nhận |
| `tu-dien.html` | Từ điển sống, tìm kiếm không dấu, đóng góp tư liệu |
| `goc-hoc-tap.html` | Phiếu học tập, câu hỏi phỏng vấn bô lão, cách kiểm chứng, ý tưởng dự án |
| `nguon.html` | 17 nguồn tham khảo và các điểm cần kiểm chứng |
| `ve-du-an.html` | Mục tiêu, công nghệ, thông tin nhóm thực hiện |

Mọi trang có menu chung và nút "Hỏi Mục đồng" (chatbot Việt/Anh) ở góc phải.

## Cấu trúc thư mục
- `assets/css/site.css`: giao diện chung.
- `assets/js/data.js`: toàn bộ nội dung (nguồn, điểm bản đồ, câu hỏi, từ điển, hỏi đáp). Sửa nội dung ở đây.
- `assets/js/common.js`: menu, chân trang, nút chuyển trang, chatbot.
- `assets/js/map.js`, `game.js`, `dict.js`, `pages.js`: chức năng riêng từng trang.
- `assets/img/`: tranh minh họa do AI vẽ, không phải ảnh tư liệu.

## Cập nhật
Website tĩnh, không cần cài đặt. Sửa tệp, commit lên nhánh `main`, GitHub Pages tự cập nhật sau 1–2 phút. Mã QR in từ bản cũ (`index.html#diem-…`) vẫn tự chuyển sang trang bản đồ.

Nội dung tổng hợp từ báo chí và bài nghiên cứu, mỗi mục có ghi số nguồn; chỗ gắn nhãn "Cần kiểm chứng" là nơi các nguồn chưa thống nhất.
