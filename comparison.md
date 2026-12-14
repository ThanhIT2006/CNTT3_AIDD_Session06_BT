# So sánh lượt A và lượt B

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Dùng màu `#b3121b` cho nút chính và mục điều hướng đang chọn. | Mở từng màn, quan sát nút chính và mục điều hướng đang hoạt động. | Đạt | Đạt | Cả hai bản đều đặt màu nền nút chính và màu/chân gạch mục active là `#b3121b` trong `src/styles.css`. |
| 2 | Ngày hiển thị dạng `dd/mm/yyyy`; dữ liệu gửi/lưu dạng `yyyy-mm-dd`. | Xem ngày ở màn Phòng họp và Lịch của tôi; đặt lịch rồi kiểm tra dữ liệu gửi/lưu. | Đạt* | Đạt* | Cả hai bản format ngày hiển thị qua `formatDate`; trường ngày gửi ISO từ input `type="date"`. *Cách trình bày bên trong input ngày phụ thuộc trình duyệt/locale. |
| 3 | Danh sách phòng và lịch dùng thẻ, không dùng bảng; trên điện thoại không tràn ngang. | Mở hai màn ở chiều rộng máy tính và điện thoại; kiểm tra danh sách và tràn ngang. | Đạt | Đạt | Cả hai dùng `.card-grid` với thẻ `.card`; CSS chuyển danh sách thành một cột ở màn hình rộng tối đa 760px. |
| 4 | Hủy lịch đổi trạng thái thành “Đã hủy”, giữ lịch và không tính là phòng đã đặt. | Hủy một lịch đã đặt; kiểm tra lịch còn trong Lịch của tôi và phòng không còn bị chiếm. | Đạt | Đạt | Kiểm tra API ở cả hai bản: trạng thái vẫn còn là `cancelled`, lịch không xuất hiện trong danh sách lịch đang chiếm phòng; UI vẫn hiển thị thẻ với nhãn “Đã hủy”. |
| 5 | Trước khi hủy phải hỏi xác nhận; từ chối thì giữ nguyên lịch. | Bấm “Hủy lịch”, chọn Hủy/Cancel rồi kiểm tra; lặp lại và xác nhận. | Đạt | Đạt | Cả hai màn gọi `window.confirm`; khi người dùng từ chối, hàm thoát trước khi gửi yêu cầu hủy. |
| 6 | Không sao chép tên, ảnh, tiêu đề cuộc họp hoặc dữ liệu giả trong ảnh thiết kế vào app. | Mở Lịch của tôi khi chưa có lịch; kiểm tra nội dung sau khi tự đặt một lịch. | Chưa đạt | Đạt | A tự tạo sẵn “Họp nhóm tuần”, “Demo cho khách” và “Phỏng vấn” trong `server/db.js`; B không tạo sẵn các lịch mẫu, lịch hiển thị lấy từ dữ liệu người dùng đặt. |

## Ghi nhanh cả hai lượt

- Màn đã có từ trước có còn dùng được không: Có. Màn Đặt phòng và API tạo lịch vẫn được giữ; cả hai bản cho phép chọn phòng, ngày, giờ và nội dung.
- Agent thêm gì không được yêu cầu: Có điều hướng và bộ lọc ngày ở màn Phòng họp; đây là phần hỗ trợ cần thiết để xem phòng và đặt phòng. Không thấy chức năng quản lý phòng ngoài phạm vi.
- Bằng chứng trong bảng được đối chiếu từ component/CSS và kiểm tra API đặt-hủy; chưa thực hiện lượt bấm trực tiếp trên trình duyệt hoặc chụp ảnh hai bản.

## Kết luận

- Số quyết định đạt: lượt A 5 / 6, lượt B 6 / 6 (ngày hiển thị dùng định dạng dd/mm/yyyy ở nội dung trang; input ngày phụ thuộc locale trình duyệt).
- Quyết định agent không thể tự đoán: màu thương hiệu, định dạng ngày, cách hủy lịch và xác nhận hủy; các quy ước này cần được ghi rõ.
- A còn dữ liệu đặt phòng mẫu được tạo sẵn; B bỏ dữ liệu mẫu đó và khởi tạo phòng nhưng không tạo lịch giả.
