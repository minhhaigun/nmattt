# 🛡️ Ôn thi cuối kỳ - Nhập môn An toàn Thông tin

Web app ôn thi gồm:
- **Đề cương ôn tập** chi tiết 7 chương
- **4 đề thi thử trắc nghiệm** (40 câu/đề, 60 phút)
- **2 chế độ:**
  - 📖 **Luyện tập**: Chọn đáp án → biết ngay đúng/sai → xem giải thích
  - 📝 **Thi thật**: Làm hết 40 câu → nộp bài → xem điểm số
- **Lưu lịch sử** làm bài (localStorage)
- **Responsive** cho cả desktop và mobile

## 📂 Cấu trúc thư mục

```
on-thi-web/
├── index.html          # Trang chủ
├── de-cuong.html       # Đề cương ôn tập
├── quiz.html           # Trang làm đề (universal)
├── css/
│   └── style.css       # CSS chung
├── js/
│   ├── data.js         # Dữ liệu 4 đề × 40 câu
│   └── quiz.js         # Logic làm bài
├── vercel.json         # Config Vercel
└── README.md
```

## 🚀 Deploy lên Vercel

### Cách 1: Deploy qua GitHub (Khuyến nghị)

1. **Tạo repository GitHub** mới (vd: `on-thi-attt`).
2. Push toàn bộ thư mục `on-thi-web/` lên repo:
   ```bash
   cd on-thi-web
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<username>/on-thi-attt.git
   git push -u origin main
   ```
3. Vào [vercel.com](https://vercel.com) → **Add New Project** → Import repo vừa tạo.
4. Vercel tự nhận diện là **static site** → click **Deploy**.
5. Sau 30 giây có link dạng `https://on-thi-attt.vercel.app`.

### Cách 2: Deploy qua Vercel CLI

```bash
npm install -g vercel
cd on-thi-web
vercel
# Trả lời các câu hỏi → site sẽ được deploy
```

### Cách 3: Drag & Drop

1. Zip thư mục `on-thi-web/`.
2. Vào [vercel.com/new](https://vercel.com/new) → Drag file zip vào.
3. Deploy ngay không cần Git.

## 💻 Chạy thử ở local

Vì đây là static site nên có thể mở trực tiếp:

**Cách 1: Mở trực tiếp**
- Double click `index.html` để mở bằng trình duyệt.

**Cách 2: Dùng local server** (khuyến nghị để tránh CORS):
```bash
# Python 3
cd on-thi-web
python -m http.server 8000

# Node.js
npx serve

# PHP
php -S localhost:8000
```
Sau đó mở `http://localhost:8000`.

## 📱 Responsive Design

- **Desktop**: Layout 2 cột, navigation horizontal.
- **Tablet (< 768px)**: Layout 1 cột, navigation thu gọn.
- **Mobile**: Nút hamburger menu, button to dễ chạm.

## 🎯 Tính năng

### Chế độ Luyện tập
- Chọn 1 đáp án → ngay lập tức:
  - ✅ Highlight xanh nếu đúng
  - ❌ Highlight đỏ nếu sai (đáp án đúng cũng được hiển thị)
  - 💡 Hiện giải thích chi tiết
- Không cho đổi đáp án sau khi đã chọn (chống "cheat" thay đổi sau khi biết kết quả).
- Có nút "Xem kết quả tổng" để xem điểm tổng kết.

### Chế độ Thi thật
- **Timer đếm ngược 60 phút**.
- Có thể đổi đáp án thoải mái trước khi nộp.
- Đánh dấu câu để xem lại (🚩).
- Nộp bài → xem điểm + đáp án đúng + giải thích cho mọi câu.
- Tự động nộp khi hết giờ.

### Tính năng khác
- **Question Navigator**: Grid 40 ô để chuyển nhanh giữa các câu.
- **Progress bar**: Hiển thị tiến độ đã trả lời.
- **Lịch sử làm bài**: Lưu trong localStorage, hiện ở trang chủ.
- **Floating button** lên đầu trang.

## 🛠️ Tuỳ chỉnh

### Thêm/sửa câu hỏi
Mở file `js/data.js`:
```javascript
{
  q: "Câu hỏi của bạn?",
  options: ["A. ...", "B. ...", "C. ...", "D. ..."],
  correct: 1,  // 0=A, 1=B, 2=C, 3=D
  explanation: "Giải thích đáp án..."
}
```

### Đổi thời gian thi
Trong file `js/quiz.js`, dòng:
```javascript
let testDuration = 60 * 60; // 60 phút
```

### Đổi màu chủ đạo
Mở `css/style.css`, sửa biến:
```css
:root {
  --primary: #1e3a8a;
  --accent: #f59e0b;
  /* ... */
}
```

## 📝 License

Tài liệu học tập - sử dụng cho mục đích cá nhân/giáo dục.

---

**🎓 Chúc bạn ôn thi tốt và đạt kết quả cao!**
