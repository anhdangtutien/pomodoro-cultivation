# ☁️ HƯỚNG DẪN CẤU HÌNH SUPABASE CLOUD + AUTHENTIK OAUTH2

Game **Đạo Tâm Quyết** đã tích hợp sẵn:
- **Supabase PostgreSQL Cloud Save & Bảng Phong Thần liên server** (`tauri-app/src/services/supabaseClient.ts`)
- **Authentik OAuth2 / OIDC PKCE SSO** (`tauri-app/src/services/authentikOAuth.ts`)

---

## 1. Cấu hình Supabase (Lưu dữ liệu Cloud)

1. Tạo dự án mới trên [Supabase](https://supabase.com/).
2. Mở **SQL Editor** $\rightarrow$ Dán toàn bộ nội dung file `supabase/schema.sql` và bấm **Run** để tạo bảng `player_saves`, index Chiến Lực và RLS Policy.
3. Vào **Project Settings $\rightarrow$ API**, copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)

---

## 2. Cấu hình Authentik OAuth2 / OIDC (`goauthentik/authentik`)

1. Mở trang quản trị Authentik Admin $\rightarrow$ **Applications $\rightarrow$ Providers $\rightarrow$ Create**.
2. Chọn **OAuth2/OpenID Provider**:
   - **Client type:** `Public` (vì Desktop Tauri app dùng PKCE `S256`, không lưu Client Secret trên máy người dùng).
   - **Redirect URIs / Origins:**
     - `http://localhost:1420/auth/callback` (cho `npm run dev`)
     - `http://tauri.localhost/auth/callback` (cho bản build `DaoTamQuyet.exe` trên Windows)
   - **Scopes:** `openid`, `profile`, `email`.
3. Tạo **Application** mới gắn với Provider vừa tạo.
4. Copy **Client ID** (`VITE_AUTHENTIK_CLIENT_ID`) và địa chỉ máy chủ Authentik (`VITE_AUTHENTIK_BASE_URL`, ví dụ `https://auth.yourdomain.com`).

---

## 3. Điền file `.env` và chạy lại Game

1. Copy file `tauri-app/.env.example` thành `tauri-app/.env`.
2. Điền thông tin của bạn:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

   VITE_AUTHENTIK_BASE_URL=https://auth.yourdomain.com
   VITE_AUTHENTIK_CLIENT_ID=your-authentik-client-id
   VITE_AUTHENTIK_REDIRECT_URI=http://localhost:1420/auth/callback
   ```
3. Khởi động lại game (`npm run dev` hoặc build lại `cd tauri-app && npm run tauri build -- --debug`).
4. Ngay tại màn hình Đăng Nhập, hai đèn báo **Supabase: Online** và **Authentik OAuth2: Ready** sẽ tự động sáng xanh!
