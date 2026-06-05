# 🌸 HƯỚNG DẪN DEPLOY TIỂU HOA NAM
## Facebook Messenger AI Chatbot – Hoa Nam Chinese

---

## 📁 CẤU TRÚC PROJECT

```
tieu-hoa-nam/
├── server.js          ← Code chính (webhook + Claude AI)
├── package.json       ← Danh sách thư viện
├── .env.example       ← Mẫu cấu hình (copy thành .env)
├── .gitignore         ← Bảo vệ file .env
└── HUONG_DAN.md       ← File này
```

---

## BƯỚC 1 – Lấy Anthropic API Key

1. Truy cập https://console.anthropic.com
2. Đăng nhập / Đăng ký tài khoản
3. Vào **API Keys** → **Create Key**
4. Copy key dạng `sk-ant-...`
5. Lưu vào file `.env`:
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxxx
   ```

---

## BƯỚC 2 – Tạo Facebook App & lấy Access Token

### 2.1 Tạo Facebook App
1. Truy cập https://developers.facebook.com
2. **My Apps** → **Create App**
3. Chọn loại: **Business** → Next
4. Đặt tên app: `Hoa Nam Chinese Bot` → Create App

### 2.2 Thêm sản phẩm Messenger
1. Trong App Dashboard → **Add Product** → **Messenger** → Set Up
2. Vào **Messenger** → **Settings**

### 2.3 Kết nối với Facebook Page Hoa Nam
1. Phần **Access Tokens** → **Add or Remove Pages**
2. Chọn Page "Hoa Nam Chinese" → Xác nhận quyền
3. Copy **Page Access Token** (token dài, bắt đầu bằng EAA...)
4. Lưu vào `.env`:
   ```
   FB_PAGE_ACCESS_TOKEN=EAAxxxxx
   ```

---

## BƯỚC 3 – Deploy lên Railway (MIỄN PHÍ, dễ nhất)

### 3.1 Chuẩn bị code lên GitHub
```bash
# Trên máy tính của bạn:
git init
git add .
git commit -m "Tiểu Hoa Nam v1.0"

# Tạo repo trên github.com, rồi:
git remote add origin https://github.com/your-username/tieu-hoa-nam.git
git push -u origin main
```

### 3.2 Deploy trên Railway
1. Truy cập https://railway.app
2. **New Project** → **Deploy from GitHub repo**
3. Chọn repo `tieu-hoa-nam`
4. Railway tự build và deploy!

### 3.3 Thêm biến môi trường trên Railway
1. Project → **Variables** → **New Variable**
2. Thêm lần lượt:
   ```
   ANTHROPIC_API_KEY = sk-ant-xxxxx
   FB_PAGE_ACCESS_TOKEN = EAAxxxxx
   FB_VERIFY_TOKEN = hoanam_tieu_hoa_nam_2025
   ```
3. Railway tự restart server

### 3.4 Lấy URL server
- Railway cấp URL dạng: `https://tieu-hoa-nam-production.up.railway.app`
- Đây là Webhook URL bạn cần ở Bước 4

---

## BƯỚC 4 – Kết nối Webhook với Facebook

### 4.1 Cấu hình Webhook
1. Facebook Developers → App → **Messenger** → **Settings**
2. Phần **Webhooks** → **Add Callback URL**
3. Điền:
   - **Callback URL**: `https://your-app.railway.app/webhook`
   - **Verify Token**: `hoanam_tieu_hoa_nam_2025`
4. Click **Verify and Save**
5. ✅ Nếu hiện "Complete" → thành công!

### 4.2 Subscribe các sự kiện
1. Phần **Webhooks** → chọn Page Hoa Nam Chinese
2. Click **Add Subscriptions**
3. Tích vào: `messages`, `messaging_postbacks`
4. Save

---

## BƯỚC 5 – Kiểm tra

### Test nhanh
Mở Messenger → nhắn tin vào Page Hoa Nam Chinese → Tiểu Hoa Nam sẽ trả lời!

### Kiểm tra server log trên Railway
Railway Dashboard → Deployments → View Logs
```
🌸 Tiểu Hoa Nam đang chạy trên port 3000
📨 [123456789]: Xin chào
🤖 → Chào bạn 🌸 Mình là Tiểu Hoa Nam...
```

### Test health check
Truy cập: `https://your-app.railway.app/`
```json
{
  "status": "running",
  "bot": "Tiểu Hoa Nam – Hoa Nam Chinese AI"
}
```

---

## ⚠️ LƯU Ý QUAN TRỌNG

### Bảo mật
- **KHÔNG** commit file `.env` lên GitHub (đã có .gitignore)
- Đổi `FB_VERIFY_TOKEN` thành chuỗi riêng của bạn

### Chi phí
| Dịch vụ | Chi phí |
|---------|---------|
| Railway | Miễn phí (500h/tháng) hoặc $5/tháng không giới hạn |
| Claude API | ~$0.003/1000 token ≈ vài trăm nghìn đồng/tháng nếu dùng nhiều |
| Facebook Messenger API | Miễn phí |

### Giới hạn tin nhắn Facebook
- Trong 24h đầu tiên khách nhắn: bot trả lời thoải mái
- Sau 24h không tương tác: cần dùng Message Tags (chỉ gửi nội dung liên quan)
- Để gửi quảng cáo/broadcast: cần Facebook Inbox hoặc ManyChat

---

## 🔧 PHÁT TRIỂN THÊM (tùy chọn)

### Thêm Redis để lưu lịch sử chat lâu dài
```bash
npm install ioredis
```
Thay `conversations` object bằng Redis client.

### Thêm Google Sheets để lưu lead
```bash
npm install googleapis
```
Khi khách để lại SĐT → ghi tự động vào Google Sheets.

### Thêm quick replies (nút bấm trong Messenger)
Thay `message: { text: reply }` bằng:
```js
message: {
  text: "Bạn muốn làm gì tiếp theo?",
  quick_replies: [
    { content_type: "text", title: "📚 Xem khóa học", payload: "COURSES" },
    { content_type: "text", title: "🧪 Test trình độ", payload: "TEST" },
    { content_type: "text", title: "📝 Đăng ký", payload: "REGISTER" }
  ]
}
```

---

## 📞 HỖ TRỢ

Nếu gặp vấn đề khi deploy:
- Hotline Hoa Nam: **0879 388 989**
- Website: https://tiengtrunghoanam.edu.vn

---

*Tiểu Hoa Nam – Vui học tiếng Trung cùng Hoa Nam Chinese 🏮*
