# Ôn tập Con người và Môi trường

[Làm bài trên GitHub Pages](https://hcmutquangnguyen-glitch.github.io/cnmt-quiz/)

Chọn một chương hoặc trộn cả bốn chương. Bạn có thể xem lời giải ngay hoặc đợi đến khi nộp bài. Với câu chọn nhiều đáp án, hãy chọn đủ các ý đúng rồi bấm **Kiểm tra đáp án** nếu đang xem ngay. Khi nộp, mỗi câu đúng trọn vẹn được một điểm. Câu sai và câu bỏ trống đều được 0 điểm.

Một số đề có các phiên bản khác nhau của cùng một câu. Ứng dụng ưu tiên lấy các câu khác nhau trước khi dùng thêm phiên bản khác. Các câu tham chiếu đến thứ tự phương án được giữ nguyên khi đảo đáp án.

## Chạy trên máy

Mở `index.html` bằng trình duyệt hoặc chạy `python run_quiz.py` với Python 3.9 trở lên. Trên Windows có thể mở `chay_app.bat`. Dữ liệu và kết quả làm bài được xử lý ngay trên trình duyệt. Tải lại trang sẽ xóa bài đang làm.

## Cập nhật câu hỏi

Bảng tính cục bộ `Tong_hop_cau_hoi_CNMT.xlsx` có hai trang dữ liệu là **Câu hỏi đề thi và bài tập** và **Câu hỏi bổ sung từ slide**. Mỗi dòng có mã riêng, tên chương đầy đủ, đề bài, bốn lựa chọn và lời giải. Cột H lưu đáp án gốc nếu có. Cột I là đáp án dùng để chấm, ví dụ `B` hoặc `B, C`.

Khi có bảng tính trong thư mục ứng dụng, trình chạy Python tự cập nhật dữ liệu. Cũng có thể chạy `python sync_questions.py` để tạo lại `questions_data.js` và `python sync_questions.py --check` để so sánh. Hãy kiểm tra nội dung công khai trước khi đẩy thay đổi lên nhánh `main`. GitHub Pages dùng các tệp tĩnh ở thư mục gốc.

Bộ câu hỏi dùng để tự ôn. Với đề cũ, chú ý năm thống kê, phiên bản văn bản và mô hình được nêu trong từng câu. Đáp án bổ sung là tài liệu tham khảo.
