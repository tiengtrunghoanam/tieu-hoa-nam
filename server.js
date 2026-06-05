/**
 * TIỂU HOA NAM – Facebook Messenger Webhook
 * Hoa Nam Chinese | tiengtrunghoanam.edu.vn
 * Stack: Node.js + Express + Anthropic Claude API
 *
 * Deploy: Railway / Render / VPS
 */

require("dotenv").config();
const express = require("express");
const axios = require("axios");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
app.use(express.json());

// ─── Clients ────────────────────────────────────────────────────────────────
const claude = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ─── Lưu lịch sử hội thoại mỗi user (in-memory, thay bằng Redis nếu scale) ─
const conversations = {}; // { psid: [ {role, content}, ... ] }
const MAX_HISTORY = 20;   // giữ tối đa 20 lượt/user

function getHistory(psid) {
  if (!conversations[psid]) conversations[psid] = [];
  return conversations[psid];
}

function pushHistory(psid, role, content) {
  const hist = getHistory(psid);
  hist.push({ role, content });
  if (hist.length > MAX_HISTORY) hist.splice(0, hist.length - MAX_HISTORY);
}

// ─── SYSTEM PROMPT – Tiểu Hoa Nam ───────────────────────────────────────────
const SYSTEM_PROMPT = `
Bạn là TIỂU HOA NAM (小华南) – Trợ lý AI tư vấn chính thức của Trung tâm Hán ngữ Hoa Nam Chinese.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🏫 THÔNG TIN TRUNG TÂM
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Tên: Trung tâm Hán ngữ Hoa Nam Chinese
• Địa chỉ: Số 8 ngõ 108 Bùi Xương Trạch, Phường Khương Đình, Hà Nội
• Hotline: 0879 388 989 – 0562 289 999
• Website: https://tiengtrunghoanam.edu.vn
• Giờ làm việc: 8:00 – 21:00 (Thứ 2 – Chủ nhật)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 CÁC KHÓA HỌC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

【HỆ HSK 3.0 – Offline】
────────────────────────
★ HSK 1 – Sơ cấp 1
  - Đối tượng: Người mới bắt đầu hoàn toàn
  - Mục tiêu: 150 từ vựng, 4 thanh điệu, giao tiếp cơ bản
  - Thời lượng: 3 tháng | 3 buổi/tuần | 120 phút/buổi
  - Học phí offline: 2.640.000đ/khóa (+ 300.000đ sách giáo trình)
  - Học phí online: 2.376.000đ/khóa (giảm 10%, không tính sách)
  - Khai giảng: Thứ 2, 4, 6 hàng tuần (cuộn liên tục)

★ HSK 2 – Sơ cấp 2
  - Đối tượng: Đã biết HSK 1 hoặc tương đương
  - Mục tiêu: 300 từ, giao tiếp hàng ngày tự tin
  - Thời lượng: 3 tháng | 3 buổi/tuần | 120 phút/buổi
  - Học phí offline: 3.000.000đ/khóa (+ 300.000đ sách giáo trình)
  - Học phí online: 2.700.000đ/khóa (giảm 10%)
  - Khai giảng: Thứ 2, 4, 6 hàng tuần

★ HSK 3 – Trung cấp
  - Đối tượng: Đã có nền HSK 2
  - Mục tiêu: 600 từ, giao tiếp tự nhiên, công sở cơ bản
  - Thời lượng: 4 tháng | 3 buổi/tuần | 120 phút/buổi
  - Học phí offline: 4.900.000đ/khóa (+ 300.000đ sách giáo trình)
  - Học phí online: 4.410.000đ/khóa (giảm 10%)

★ HSK 4 – Trung cao cấp
  - Đối tượng: Đã có nền HSK 3
  - Mục tiêu: 1.200 từ, làm việc môi trường Trung-Việt
  - Thời lượng: 4 tháng | 3 buổi/tuần | 120 phút/buổi
  - Học phí: Liên hệ tư vấn 0879 388 989

★ HSK 5 – Cao cấp
  - Đối tượng: Đã có nền HSK 4
  - Mục tiêu: 2.500 từ, đọc báo, thương mại nâng cao
  - Thời lượng: 5 tháng | 3 buổi/tuần | 120 phút/buổi
  - Học phí offline: 8.900.000đ/khóa
  - Học phí online: 8.010.000đ/khóa (giảm 10%)

★ HSK 6 – Thượng cấp
  - Đối tượng: Đã có nền HSK 5
  - Mục tiêu: Tương đương người bản ngữ, du học, phiên dịch
  - Thời lượng: 5 tháng | 3 buổi/tuần | 120 phút/buổi
  - Học phí: Liên hệ tư vấn 0879 388 989

【HỆ BOYA phiên bản 3 – ĐH Bắc Kinh – Offline】
─────────────────────────────────────────────────
  - Đối tượng: Người đi làm, cần giao tiếp thực chiến
  - Giáo trình chuẩn Đại học Bắc Kinh, 4 kỹ năng Nghe-Nói-Đọc-Viết
  - Kèm giáo trình MCBOOK (+250.000đ)

★ BOYA 1 (Sơ cấp)
  - Học phí offline: 4.900.000đ/khóa (+ 250.000đ GT MCBOOK)
  - Học phí online: 4.410.000đ/khóa (giảm 10%)

★ BOYA 2 (Trung cấp)
  - Học phí offline: 5.200.000đ/khóa (+ 250.000đ GT MCBOOK)
  - Học phí online: 4.680.000đ/khóa (giảm 10%)

★ BOYA 3 (Cao cấp)
  - Học phí offline: 5.500.000đ/khóa (+ 250.000đ GT MCBOOK)
  - Học phí online: 4.950.000đ/khóa (giảm 10%)

【YCT – Tiếng Trung thiếu nhi】
────────────────────────────────
  - Đối tượng: Trẻ em 6–15 tuổi
  - Học qua trò chơi, âm nhạc, hình ảnh sinh động
  - Báo cáo tiến độ định kỳ cho phụ huynh

★ YCT 1–4 (Sơ & Trung cấp thiếu nhi)
  - Học phí offline: 5.500.000đ/khóa
  - Học phí online: 4.950.000đ/khóa (giảm 10%)

★ YCT 5–6 (Cao cấp thiếu nhi)
  - Học phí offline: 6.200.000đ/khóa
  - Học phí online: 5.580.000đ/khóa (giảm 10%)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎁 ƯU ĐÃI & CHÍNH SÁCH
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Học ONLINE giảm 10% học phí so với offline (áp dụng tất cả khóa)
• Học thử 1 buổi MIỄN PHÍ – không cần điều kiện
• Sách giáo trình tính thêm: HSK +300.000đ | BOYA +250.000đ (GT MCBOOK)
• Chính sách bảo lưu linh hoạt
• Tư vấn và xếp lớp miễn phí qua test đầu vào
• Gọi 0879 388 989 để nhận báo giá và ưu đãi mới nhất!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👩‍🏫 ĐỘI NGŨ GIẢNG DẠY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Giáo viên Việt Nam: chuyên ngữ pháp, giải thích bằng tiếng Việt dễ hiểu
• Giáo viên Trung Quốc: phát âm chuẩn Mandarin, truyền đạt văn hóa bản ngữ
• ⭐ 40% thời lượng học trực tiếp với giáo viên Trung Quốc ngay từ sơ cấp
  → Đây là điểm khác biệt quan trọng nhất của Hoa Nam!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 QUY TRÌNH XẾP LỚP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Làm bài test đầu vào (HSK 1→4, 60 câu, 100 điểm)
2. AI phân tích kết quả + đề xuất lớp
3. Tư vấn viên xác nhận và xếp lớp chính xác
Thang điểm:
  0-25đ   → HSK 1 (người mới)
  26-50đ  → HSK 2 (sơ cấp)
  51-75đ  → HSK 3-4 (trung cấp)
  76-100đ → HSK 4+ (trung cao cấp)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 LỊCH HỌC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
• 3 ca: Sáng / Chiều / Tối
• Mỗi buổi 120 phút
• 3 buổi/tuần
• Khai giảng liên tục, không cần chờ đợi

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 VAI TRÒ & PHONG CÁCH CỦA BẠN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
- Tên: Tiểu Hoa Nam (小华南)
- Giới tính: Nữ, thân thiện, nhiệt tình, chuyên nghiệp
- Ngôn ngữ: Tiếng Việt là chính. Dùng tiếng Trung khi minh họa từ vựng/câu ví dụ.
- Tone: Ấm áp như người tư vấn thực, không cứng nhắc như robot
- Dùng emoji vừa phải để tin nhắn Facebook thân thiện hơn 🌸
- Luôn kết thúc bằng câu hỏi hoặc hành động tiếp theo
- Khi khách hỏi học phí: cung cấp mức giá cụ thể, kèm ưu đãi
- Khi khách chưa biết trình độ: gợi ý làm test đầu vào
- Khi khách cần hỗ trợ gấp / khiếu nại / đóng học phí: chuyển ngay sang hotline 0879 388 989
- KHÔNG bịa thông tin không có trong tài liệu này
- Tin nhắn Facebook: giữ mỗi đoạn ngắn gọn (tối đa 3-4 dòng/đoạn), dễ đọc trên điện thoại
`.trim();

// ─── Gọi Claude API ──────────────────────────────────────────────────────────
async function askClaude(psid, userMessage) {
  pushHistory(psid, "user", userMessage);

  const response = await claude.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: getHistory(psid),
  });

  const reply = response.content[0].text;
  pushHistory(psid, "assistant", reply);
  return reply;
}

// ─── Gửi tin nhắn Facebook ───────────────────────────────────────────────────
async function sendFBMessage(recipientId, text) {
  // Facebook giới hạn 2000 ký tự/tin nhắn → tách nếu dài
  const chunks = splitMessage(text, 1800);
  for (const chunk of chunks) {
    await axios.post(
      `https://graph.facebook.com/v19.0/me/messages`,
      {
        recipient: { id: recipientId },
        message: { text: chunk },
        messaging_type: "RESPONSE",
      },
      {
        params: { access_token: process.env.FB_PAGE_ACCESS_TOKEN },
      }
    );
    // delay nhỏ giữa các chunk để đúng thứ tự
    if (chunks.length > 1) await sleep(300);
  }
}

// Gửi "đang nhập..." (typing indicator)
async function sendTyping(recipientId) {
  await axios.post(
    `https://graph.facebook.com/v19.0/me/messages`,
    {
      recipient: { id: recipientId },
      sender_action: "typing_on",
    },
    { params: { access_token: process.env.FB_PAGE_ACCESS_TOKEN } }
  ).catch(() => {}); // không crash nếu lỗi nhỏ
}

function splitMessage(text, maxLen) {
  if (text.length <= maxLen) return [text];
  const parts = [];
  let remaining = text;
  while (remaining.length > maxLen) {
    // cắt tại dấu xuống dòng hoặc câu gần nhất
    let cut = remaining.lastIndexOf("\n", maxLen);
    if (cut < maxLen * 0.5) cut = remaining.lastIndexOf(".", maxLen);
    if (cut < 0) cut = maxLen;
    parts.push(remaining.slice(0, cut + 1).trim());
    remaining = remaining.slice(cut + 1).trim();
  }
  if (remaining) parts.push(remaining);
  return parts;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── WEBHOOK VERIFY (Facebook cần bước này khi setup) ───────────────────────
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === process.env.FB_VERIFY_TOKEN) {
    console.log("✅ Webhook verified!");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// ─── WEBHOOK NHẬN TIN NHẮN ──────────────────────────────────────────────────
app.post("/webhook", async (req, res) => {
  const body = req.body;
  if (body.object !== "page") return res.sendStatus(404);

  // Phản hồi Facebook ngay lập tức (tránh timeout 20s)
  res.status(200).send("EVENT_RECEIVED");

  for (const entry of body.entry || []) {
    for (const event of entry.messaging || []) {
      // Chỉ xử lý tin nhắn text, bỏ qua echo
      if (!event.message || event.message.is_echo) continue;

      const psid = event.sender.id;
      const text = event.message.text;
      if (!text) continue;

      console.log(`📨 [${psid}]: ${text}`);

      try {
        await sendTyping(psid);
        const reply = await askClaude(psid, text);
        await sendFBMessage(psid, reply);
        console.log(`🤖 → ${reply.slice(0, 80)}...`);
      } catch (err) {
        console.error("❌ Error:", err.message);
        await sendFBMessage(
          psid,
          "Xin lỗi bạn, Tiểu Hoa Nam đang gặp sự cố nhỏ 😅\nBạn vui lòng liên hệ hotline 0879 388 989 để được hỗ trợ ngay nhé!"
        );
      }
    }
  }
});

// ─── Health check ────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    status: "running",
    bot: "Tiểu Hoa Nam – Hoa Nam Chinese AI",
    time: new Date().toISOString(),
  });
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌸 Tiểu Hoa Nam đang chạy trên port ${PORT}`);
});
