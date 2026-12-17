# Ôn tập Con người và Môi trường

[Làm bài trên GitHub Pages](https://hcmutquangnguyen-glitch.github.io/cnmt-quiz/)

Chọn một chương hoặc trộn cả bốn chương. Trong **Bộ câu hỏi**, chọn **Câu bẫy từ slide** để luyện riêng 48 câu vận dụng, mỗi chương 12 câu. Để làm trọn bộ, chọn **Tất cả chương** rồi chọn **Tất cả** ở mục số câu hỏi.

Ngân hàng có 787 câu, gồm 507 câu đề thi và bài tập ban đầu, 22 câu từ slide, 210 câu biên soạn bổ sung và 48 câu bẫy. Các phiên bản trùng lặp đã được gộp; chỉ một đại diện được đưa vào ngân hàng công khai. Mã **BS** có thể là câu chuyển từ tự luận, câu được viết lại từ ảnh hoặc bài tập bổ sung dữ kiện. Mã **BAY** là câu tự soạn theo bài giảng, kèm trang PDF trong phần giải thích.

**Tự chuyển câu** được bật sẵn. Khi xem đáp án ngay, bạn có 2 giây trước khi chuyển và có thể bấm **Ở lại câu này** để đọc tiếp. Nếu chọn xem kết quả sau khi nộp, thời gian chờ là 0,45 giây. Bạn có thể tắt tính năng ngay trong bài. Trình duyệt ghi nhớ lựa chọn này khi cho phép lưu cài đặt.

Với câu nhiều đáp án, chọn đủ các ý rồi bấm **Kiểm tra đáp án** hoặc **Xác nhận lựa chọn** để chuyển tiếp. Câu cuối luôn chờ bạn bấm **Nộp bài**. Mỗi câu đúng trọn vẹn được một điểm. Câu sai và câu bỏ trống đều được 0 điểm.

Một số đề có các phiên bản khác nhau của cùng một câu. Ứng dụng ưu tiên lấy các câu khác nhau trước khi dùng thêm phiên bản khác. Các câu tham chiếu đến thứ tự phương án được giữ nguyên khi đảo đáp án.

## Chạy trên máy

Mở `index.html` bằng trình duyệt hoặc chạy `python run_quiz.py` với Python 3.9 trở lên. Trên Windows có thể mở `chay_app.bat`. Dữ liệu và kết quả làm bài được xử lý ngay trên trình duyệt. Tải lại trang sẽ xóa bài đang làm.

## Cập nhật câu hỏi

Bảng tính cục bộ `Tong_hop_cau_hoi_CNMT.xlsx` có hai trang dữ liệu là **Câu hỏi đề thi và bài tập** và **Câu hỏi bổ sung từ slide**. Mỗi dòng có mã riêng, tên chương đầy đủ, đề bài, bốn lựa chọn và lời giải. Cột H lưu đáp án gốc nếu có. Cột I là đáp án dùng để chấm, ví dụ `B` hoặc `B, C`.

Khi có bảng tính trong thư mục ứng dụng, trình chạy Python tự cập nhật dữ liệu. Cũng có thể chạy `python sync_questions.py` để tạo lại `questions_data.js` và `python sync_questions.py --check` để so sánh. Hãy kiểm tra nội dung công khai trước khi đẩy thay đổi lên nhánh `main`. GitHub Pages dùng các tệp tĩnh ở thư mục gốc.

Trang **Đối chiếu** trong Excel liên kết số câu của 12 nhóm tài liệu với mã câu tương ứng hoặc cùng chủ đề. Các mã có thể lặp lại khi nhiều đề hỏi cùng một nội dung. Trang này dùng để tra cứu tại thời điểm tổng hợp. Khi sửa nội dung, hãy cập nhật hai trang dữ liệu chính.

Bộ câu hỏi dùng để tự ôn. Với đề cũ, chú ý năm thống kê, phiên bản văn bản và mô hình được nêu trong từng câu. Đáp án bổ sung là tài liệu tham khảo. Có thể đối chiếu cách tính [VN_AQI](https://cem.gov.vn/storage/news_file_attach/QD%201459%20TCMT%20ngay%2012.11.2019%20AQI.pdf) và [chỉ số chất lượng nước](https://cem.gov.vn/tin-tuc-moi-truong/tong-cuc-moi-truong-ban-hanh-huong-dan-ky-thuat-tinh-toan-va-cong-bo-chi-so-chat-luong-nuoc-viet-nam) với tài liệu của cơ quan quan trắc môi trường.
