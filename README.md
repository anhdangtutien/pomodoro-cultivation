# ⚡ POMODORO TIÊN LỘ — Pomodoro Cultivation
> **Game Pomodoro Tiên Lộ — Tu Tiên & Luyện Cổ Chống Brainrot** — Reward players for locking in study time with Xianxia progression, AI webcam anti-distraction, pet/Gu raising, procedural storylines, Gacha, and turn-based PvP.

Built with **Rust Core**, **Tauri v2**, **React 19 + Tailwind CSS v4**, **TensorFlow.js (COCO-SSD)**, **Supabase**, and **Authentik OAuth2 (PKCE)**.

---

## 🌟 Tính Năng Nổi Bật

### 1. 🧘 Tụ Linh Pháp Trận Pomodoro & AI Thiên Nhãn (On-Device)
- **Giao diện Pháp Trận Bát Quái** xoay chuyển theo thời gian thực khi bế quan.
- **AI Camera Detection (100% cục bộ bằng TensorFlow.js COCO-SSD):**
  - Tự động phát hiện **điện thoại di động (`cell phone`)** $\rightarrow$ đóng băng đồng hồ & cảnh báo **Tâm Ma Xâm Nhập**.
  - Tự động phát hiện **rời khỏi ghế (`person`)** $\rightarrow$ tạm dừng Pomodoro; rời ghế quá **15 phút** bắt đầu trừ Tu Vi & Linh Thạch, quá **30 phút** hủy phiên bế quan.
- **Chạy nền mượt mà:** Đóng popup Bế Quan để ngắm Pet trong Động Phủ trong khi đồng hồ & camera AI vẫn tiếp tục chạy.

### 2. 🦁 Hai Đạo Lộ Cố Định: Ngự Thú Tu Tiên vs Cổ Sư Luyện Cổ
- **Ngự Thú Tu Tiên (Chính Đạo):**
  - Cảnh giới: *Luyện Khí (10 tầng) $\rightarrow$ Trúc Cơ (Sơ/Trung/Hậu/Viên Mãn) $\rightarrow$ Kết Đan $\rightarrow$ Nguyên Anh*.
  - Slot thú: Luyện Khí (1 thú) $\rightarrow$ Trúc Cơ (2 thú) $\rightarrow$ Kết Đan (3 thú).
- **Cổ Sư Luyện Cổ (Kỳ Đạo — phong cách Cổ Chân Nhân):**
  - Cảnh giới: *Nhất $\rightarrow$ Ngũ Chuyển (Phàm Cổ)* & *Lục $\rightarrow$ Cửu Chuyển (Tiên Cổ)*.
  - Cơ chế **Dưỡng Cổ ăn đúng món yêu thích** (*Nguyệt Lan Diệp, Thanh Trúc Tửu, Hắc Trư Nhục...*) để kích hoạt **Tiến Hóa thăng Chuyển**.

### 3. 🏡 Động Phủ Nuôi Pet Toàn Màn Hình & 34 Linh Thú / Cổ Trùng (R / SR / SSR)
- Động Phủ làm giao diện mặc định kiểu game nuôi pet với thanh icon nổi bên góc phải.
- 18 Linh Thú & 16 Cổ Trùng đầy đủ phẩm chất **R / SR / SSR**, tích hợp **Tụ Bảo Bồn (Gacha x1 / x10 / Pity 30)** và **Gacha miễn phí đầu game**.
- **Hồ Sơ Tu Sĩ** có chân dung thật, Linh Căn, chỉ số bản thể và đổi Pháp Tướng.

### 4. 📜 Phẩm Chất Linh Căn Tự Sinh & Cốt Truyện Tự Sinh Hội Tụ
- Đo lường Linh Căn / Tư Chất ngẫu nhiên đầu game (`0.55x` Phế Linh Căn đến `2.0x` Thiên Linh Căn / Thập Tuyệt Thể).
- Hỗ trợ **Tẩy Tủy Chính Đạo** hoặc **Cấm Thuật Ma Đạo (kiểu Phương Nguyên)** để nghịch thiên cải mệnh.
- Các chương cốt truyện tự sinh theo ngữ cảnh và hội tụ về mốc **100 Điểm Thiên Mệnh** mở khóa **4 Đại Kết Cục Cuối Cùng**.

### 5. ⚔️ Luận Đạo Đánh Theo Lượt & Bảng Phong Thần
- Đấu trường đánh theo lượt kiểu Pokémon Tiên Hiệp (Công Kích, Tuyệt Kỹ, Hộ Thuẫn, Đại Sát Chiêu, Đổi Linh Thú, Tự Động Đánh) kèm hoạt ảnh lao tới, rung trúng đòn và sát thương bay lên.
- **Bảng Phong Thần** xếp hạng chung cả 2 phái theo Tổng Chiến Lực, đồng bộ qua **Supabase Cloud**.

### 6. 🔐 Đăng Nhập Authentik OAuth2 (PKCE) & Lưu Cloud Supabase
- Màn hình chờ chuẩn Game Online: Chọn Server (*Thanh Vân Giới, Cổ Nguyệt Sơn, Thiên Nam Vực, Bắc Minh Băng Nguyên*) + **Bắt Đầu Trò Chơi**.

---

## 📁 Cấu Trúc Dự Án

```text
pomodoro-cultivation/
├── Cargo.toml                  # Rust workspace (shared, server, client)
├── package.json                # Root npm scripts (npm run dev / build)
├── crates/
│   ├── shared/                 # Core Rust domain models, combat & AI metrics
│   ├── server/                 # Axum + WebSocket real-time PvP & Leaderboard server
│   └── client/                 # Legacy lightweight egui desktop client
├── tauri-app/                  # Main Desktop App (Tauri v2 + React 19 + Tailwind v4)
│   ├── .env.example            # Mẫu biến môi trường Supabase + Authentik
│   ├── public/assets/          # 11 bức artwork Tiên Hiệp (Động Phủ, Nhân Vật, Pet, Cổ)
│   ├── src/                    # Giao diện React + Services (Supabase, Authentik PKCE)
│   └── src-tauri/              # Tauri v2 Rust backend
├── supabase/
│   └── schema.sql              # PostgreSQL schema + RLS + Realtime cho bảng player_saves
├── authentik/
│   ├── docker-compose.yml      # Stack Docker chạy Authentik OAuth2/OIDC
│   └── .env.example            # Mẫu biến môi trường cho Authentik Docker
└── docs/
    └── CLOUD_SETUP.md          # Hướng dẫn chi tiết cấu hình Supabase & Authentik
```

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy

### 1. Chạy chế độ phát triển (Desktop App)
```powershell
cd tauri-app
npm install
cd ..
npm run dev
```

### 2. Build bản phát hành độc lập (`.exe`)
```powershell
cd tauri-app
npm run tauri build -- --no-bundle
```

### 3. Thiết lập Cloud Save (Supabase) & OAuth2 (Authentik)
Xem hướng dẫn chi tiết từng bước tại [docs/CLOUD_SETUP.md](docs/CLOUD_SETUP.md).
