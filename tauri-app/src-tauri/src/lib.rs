use shared::{
    combat::{self, CombatResult},
    models::{
        CoTrung, CultivationRealm, Faction, GuFavoriteFood, GuMasterRealm, GuMasterStage,
        KetDanStage, LinhThu, PlayerProfile, TrucCoStage,
    },
};

#[tauri::command]
fn get_default_player(username: String, faction_str: String) -> PlayerProfile {
    let faction = if faction_str == "CoSu" {
        Faction::CoSu
    } else {
        Faction::NguThu
    };
    PlayerProfile::new_default(&username, faction)
}

#[tauri::command]
fn calculate_combat_power(profile: PlayerProfile) -> u32 {
    profile.calculate_combat_power()
}

#[tauri::command]
fn run_battle_simulation(p1: PlayerProfile, p2: PlayerProfile) -> CombatResult {
    combat::simulate_battle(&p1, &p2)
}

#[tauri::command]
fn feed_gu_command(
    mut gu: CoTrung,
    food: GuFavoriteFood,
    amount: u32,
) -> Result<(CoTrung, String), String> {
    let msg = gu.feed(&food, amount)?;
    Ok((gu, msg))
}

#[tauri::command]
fn evolve_gu_command(mut gu: CoTrung) -> Result<(CoTrung, String), String> {
    let msg = gu.evolve()?;
    Ok((gu, msg))
}

#[tauri::command]
fn feed_pet_command(mut pet: LinhThu, exp: u32) -> (LinhThu, bool) {
    let leveled = pet.gain_exp(exp);
    (pet, leveled)
}

#[tauri::command]
fn perform_realm_breakthrough(mut profile: PlayerProfile) -> (PlayerProfile, String) {
    if profile.tu_vi_exp < profile.tu_vi_max {
        return (profile, "Tu vi chưa viên mãn, không thể cưỡng ép phá cảnh!".to_string());
    }

    profile.tu_vi_exp -= profile.tu_vi_max;
    profile.tu_vi_max = (profile.tu_vi_max as f32 * 1.35) as u32;

    let mut msg = String::new();

    match profile.faction {
        Faction::NguThu => match profile.nguthu_realm {
            CultivationRealm::PhamNhan => {
                profile.nguthu_realm = CultivationRealm::LuyenKhi(1);
                msg = "Đo lường linh căn thành công! Bước vào Luyện Khí Tầng 1!".to_string();
            }
            CultivationRealm::LuyenKhi(lvl) => {
                if lvl < 10 {
                    profile.nguthu_realm = CultivationRealm::LuyenKhi(lvl + 1);
                    msg = format!("Đột phá thành công thăng lên Luyện Khí Tầng {}!", lvl + 1);
                } else {
                    profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::SoKy);
                    msg = "KINH THIÊN ĐỘNG ĐỊA! Đúc thành Đạo Cơ, thăng lên Trúc Cơ Sơ Kỳ! Mở khóa Slot Linh Thú thứ 2!".to_string();
                }
            }
            CultivationRealm::TrucCo(st) => match st {
                TrucCoStage::SoKy => {
                    profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::TrungKy);
                    msg = "Đạo cơ vững chắc, thăng lên Trúc Cơ Trung Kỳ!".to_string();
                }
                TrucCoStage::TrungKy => {
                    profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::HauKy);
                    msg = "Thăng lên Trúc Cơ Hậu Kỳ!".to_string();
                }
                TrucCoStage::HauKy => {
                    profile.nguthu_realm = CultivationRealm::TrucCo(TrucCoStage::VienMan);
                    msg = "Đạt tới Trúc Cơ Viên Mãn, chuẩn bị kết đan!".to_string();
                }
                TrucCoStage::VienMan => {
                    profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::HaPham);
                    msg = "ĐAN THÀNH THIÊN ĐỊA BIẾN! Ngưng kết Kim Đan, mở khóa Slot Linh Thú thứ 3 (Tam Giác Trận)!".to_string();
                }
            },
            CultivationRealm::KetDan(st) => match st {
                KetDanStage::HaPham => {
                    profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::TrungPham);
                    msg = "Kim Đan lột xác thăng lên Trung Phẩm!".to_string();
                }
                KetDanStage::TrungPham => {
                    profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::ThuongPham);
                    msg = "Thăng lên Thượng Phẩm Kim Đan!".to_string();
                }
                KetDanStage::ThuongPham => {
                    profile.nguthu_realm = CultivationRealm::KetDan(KetDanStage::CuuChuyenVienMan);
                    msg = "CỬU CHUYỂN KIM ĐAN ĐẠI VIÊN MÃN!".to_string();
                }
                KetDanStage::CuuChuyenVienMan => {
                    profile.nguthu_realm = CultivationRealm::NguyenAnh;
                    msg = "VỠ ĐAN HÓA ANH! Bước vào NGUYÊN ANH KỲ ĐẠI NĂNG!".to_string();
                }
            },
            CultivationRealm::NguyenAnh => {
                msg = "Đã đạt Nguyên Anh Đỉnh Phong!".to_string();
            }
        },
        Faction::CoSu => {
            let next_stage = |st: GuMasterStage| match st {
                GuMasterStage::SoGiai => GuMasterStage::TrungGiai,
                GuMasterStage::TrungGiai => GuMasterStage::CaoGiai,
                GuMasterStage::CaoGiai => GuMasterStage::DinhPhong,
                GuMasterStage::DinhPhong => GuMasterStage::SoGiai,
            };

            match profile.cosu_realm {
                GuMasterRealm::PhamNhan => {
                    profile.cosu_realm = GuMasterRealm::NhatChuyen(GuMasterStage::SoGiai);
                    msg = "Khai mở Không Khiếu thành công! Nhất Chuyển Cổ Sư!".to_string();
                }
                GuMasterRealm::NhatChuyen(st) => {
                    if st == GuMasterStage::DinhPhong {
                        profile.cosu_realm = GuMasterRealm::NhiChuyen(GuMasterStage::SoGiai);
                        msg = "ĐỘT PHÁ NHỊ CHUYỂN CỔ SƯ (Xích Thiết Chân Nguyên)! Mở khóa thêm slot Cổ!".to_string();
                    } else {
                        profile.cosu_realm = GuMasterRealm::NhatChuyen(next_stage(st));
                        msg = "Chân nguyên tăng tiến một tiểu cảnh giới!".to_string();
                    }
                }
                GuMasterRealm::NhiChuyen(st) => {
                    if st == GuMasterStage::DinhPhong {
                        profile.cosu_realm = GuMasterRealm::TamChuyen(GuMasterStage::SoGiai);
                        msg = "ĐỘT PHÁ TAM CHUYỂN CỔ SƯ (Bạch Ngân Chân Nguyên)!".to_string();
                    } else {
                        profile.cosu_realm = GuMasterRealm::NhiChuyen(next_stage(st));
                        msg = "Chân nguyên tăng tiến!".to_string();
                    }
                }
                GuMasterRealm::TamChuyen(st) => {
                    if st == GuMasterStage::DinhPhong {
                        profile.cosu_realm = GuMasterRealm::TuChuyen(GuMasterStage::SoGiai);
                        msg = "ĐỘT PHÁ TỨ CHUYỂN CỔ SƯ (Hoàng Kim Chân Nguyên)! Hình thành bộ Ngũ Hành Cổ!".to_string();
                    } else {
                        profile.cosu_realm = GuMasterRealm::TamChuyen(next_stage(st));
                        msg = "Chân nguyên tăng tiến!".to_string();
                    }
                }
                GuMasterRealm::TuChuyen(st) => {
                    if st == GuMasterStage::DinhPhong {
                        profile.cosu_realm = GuMasterRealm::NguChuyen(GuMasterStage::SoGiai);
                        msg = "ĐỘT PHÁ NGŨ CHUYỂN CỔ SƯ (Tử Tinh Chân Nguyên)! Cực hạn phàm trần!".to_string();
                    } else {
                        profile.cosu_realm = GuMasterRealm::TuChuyen(next_stage(st));
                        msg = "Chân nguyên tăng tiến!".to_string();
                    }
                }
                GuMasterRealm::NguChuyen(st) => {
                    if st == GuMasterStage::DinhPhong {
                        profile.cosu_realm = GuMasterRealm::LucChuyen;
                        msg = "NGHỊCH THIÊN THĂNG TIÊN! BƯỚC VÀO LỤC CHUYỂN CỔ TIÊN (Thanh Đề Tiên Nguyên)!".to_string();
                    } else {
                        profile.cosu_realm = GuMasterRealm::NguChuyen(next_stage(st));
                        msg = "Đỉnh phong tiến triển!".to_string();
                    }
                }
                _ => {
                    msg = "Cổ Tiên cảnh giới biến ảo khôn lường!".to_string();
                }
            }
        }
    }

    (profile, msg)
}

const GAME_LOGO_PNG: &[u8] = include_bytes!("../icons/128x128@2x.png");

fn encode_base64(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(input.len().div_ceil(3) * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;

        out.push(TABLE[((triple >> 18) & 0x3F) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3F) as usize] as char);
        if chunk.len() > 1 {
            out.push(TABLE[((triple >> 6) & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(TABLE[(triple & 0x3F) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

fn build_oauth_callback_html(is_error: bool) -> String {
    let logo_b64 = encode_base64(GAME_LOGO_PNG);
    let page_title = if is_error {
        "Pomodoro Tiên Lộ — Đăng Nhập Chưa Hoàn Tất"
    } else {
        "Pomodoro Tiên Lộ — Đăng Nhập Thành Công"
    };
    let status_pill = if is_error {
        "✦ XÁC THỰC CHƯA HOÀN TẤT ✦"
    } else {
        "✦ XÁC THỰC ĐẠO HỮU THÀNH CÔNG ✦"
    };
    let heading = if is_error {
        "Đăng Nhập Chưa Hoàn Tất"
    } else {
        "Đăng Nhập Thành Công!"
    };
    let description = if is_error {
        "Phiên xác thực đã bị hủy hoặc gặp sự cố. Bạn có thể đóng tab này và thử đăng nhập lại trong ứng dụng <strong>Pomodoro Tiên Lộ</strong>."
    } else {
        "Linh ấn đã liên kết với tài khoản của đạo hữu. Bạn có thể đóng tab trình duyệt này và quay lại ứng dụng <strong>Pomodoro Tiên Lộ</strong> để tiếp tục hành trình bế quan tu đạo."
    };
    let status_class = if is_error { "is-error" } else { "is-success" };
    let badge_svg = if is_error {
        r##"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="8" x2="12" y2="12.5"></line><circle cx="12" cy="16.5" r="0.9" fill="currentColor" stroke="none"></circle></svg>"##
    } else {
        r##"<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>"##
    };

    let template = r##"<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>__PAGE_TITLE__</title>
  <link rel="icon" type="image/png" href="data:image/png;base64,__LOGO_B64__" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Cinzel:wght@700;900&display=swap" rel="stylesheet" />
  <style>
    :root {
      color-scheme: dark;
      --bg-deep: #050a09;
      --bg-jade: #091815;
      --gold-1: #fef3c7;
      --gold-2: #f59e0b;
      --gold-3: #d97706;
      --emerald-glow: rgba(16, 185, 129, 0.22);
      --cyan-glow: rgba(34, 211, 238, 0.14);
      --amber-glow: rgba(245, 158, 11, 0.24);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #f1f5f9;
      background:
        radial-gradient(circle at 20% 18%, var(--emerald-glow), transparent 44%),
        radial-gradient(circle at 82% 20%, var(--amber-glow), transparent 42%),
        radial-gradient(circle at 50% 88%, var(--cyan-glow), transparent 48%),
        linear-gradient(165deg, var(--bg-deep) 0%, var(--bg-jade) 52%, #040807 100%);
      overflow: hidden;
      position: relative;
    }

    .qi-orb {
      position: fixed;
      border-radius: 9999px;
      pointer-events: none;
      filter: blur(1px);
      opacity: 0.45;
      animation: qiFloat 7s ease-in-out infinite;
    }
    .qi-orb.one {
      width: 10px; height: 10px; left: 16%; top: 24%;
      background: radial-gradient(circle, #fde68a, transparent 70%);
      animation-delay: 0s;
    }
    .qi-orb.two {
      width: 14px; height: 14px; right: 18%; top: 30%;
      background: radial-gradient(circle, #6ee7b7, transparent 70%);
      animation-delay: 1.8s;
    }
    .qi-orb.three {
      width: 8px; height: 8px; left: 26%; bottom: 22%;
      background: radial-gradient(circle, #67e8f9, transparent 70%);
      animation-delay: 3.1s;
    }
    .qi-orb.four {
      width: 12px; height: 12px; right: 24%; bottom: 18%;
      background: radial-gradient(circle, #fbbf24, transparent 70%);
      animation-delay: 4.4s;
    }

    @keyframes qiFloat {
      0%, 100% { transform: translateY(0) scale(1); opacity: 0.35; }
      50% { transform: translateY(-18px) scale(1.25); opacity: 0.75; }
    }

    @keyframes cardEnter {
      0% { opacity: 0; transform: translateY(16px) scale(0.97); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    @keyframes haloSpin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .card {
      position: relative;
      width: 100%;
      max-width: 460px;
      padding: 36px 30px 28px;
      border-radius: 24px;
      text-align: center;
      background: linear-gradient(165deg, rgba(12, 24, 21, 0.94) 0%, rgba(6, 13, 12, 0.97) 100%);
      border: 1px solid rgba(217, 175, 86, 0.38);
      box-shadow:
        0 24px 60px rgba(0, 0, 0, 0.68),
        0 0 42px rgba(245, 158, 11, 0.14),
        inset 0 1px 0 rgba(254, 243, 199, 0.2);
      backdrop-filter: blur(14px);
      animation: cardEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .corner {
      position: absolute;
      width: 18px;
      height: 18px;
      border-color: rgba(245, 196, 81, 0.65);
      pointer-events: none;
    }
    .corner.tl { top: 12px; left: 12px; border-top: 2px solid; border-left: 2px solid; border-top-left-radius: 6px; }
    .corner.tr { top: 12px; right: 12px; border-top: 2px solid; border-right: 2px solid; border-top-right-radius: 6px; }
    .corner.bl { bottom: 12px; left: 12px; border-bottom: 2px solid; border-left: 2px solid; border-bottom-left-radius: 6px; }
    .corner.br { bottom: 12px; right: 12px; border-bottom: 2px solid; border-right: 2px solid; border-bottom-right-radius: 6px; }

    .logo-stage {
      position: relative;
      width: 116px;
      height: 116px;
      margin: 0 auto 20px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .logo-halo {
      position: absolute;
      inset: 0;
      border-radius: 28px;
      background: conic-gradient(
        from 0deg,
        rgba(245, 158, 11, 0.65),
        rgba(16, 185, 129, 0.45),
        rgba(34, 211, 238, 0.35),
        rgba(245, 158, 11, 0.65)
      );
      filter: blur(10px);
      opacity: 0.65;
      animation: haloSpin 10s linear infinite;
    }

    .card.is-error .logo-halo {
      background: conic-gradient(
        from 0deg,
        rgba(244, 63, 94, 0.7),
        rgba(245, 158, 11, 0.55),
        rgba(244, 63, 94, 0.7)
      );
    }

    .logo-frame {
      position: relative;
      width: 96px;
      height: 96px;
      border-radius: 22px;
      overflow: hidden;
      border: 2px solid rgba(251, 191, 36, 0.78);
      box-shadow:
        0 10px 30px rgba(0, 0, 0, 0.65),
        0 0 28px rgba(245, 158, 11, 0.35);
      background: #07110f;
    }

    .logo-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .status-badge {
      position: absolute;
      right: 2px;
      bottom: 2px;
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #071310;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
    }

    .card.is-success .status-badge {
      background: linear-gradient(135deg, #10b981 0%, #34d399 60%, #fde68a 100%);
      color: #032018;
    }

    .card.is-error .status-badge {
      background: linear-gradient(135deg, #e11d48 0%, #f59e0b 100%);
      color: #fff7ed;
    }

    .status-badge svg {
      width: 18px;
      height: 18px;
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 14px;
      border-radius: 9999px;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      margin-bottom: 12px;
    }

    .card.is-success .status-pill {
      color: #a7f3d0;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(52, 211, 153, 0.42);
    }

    .card.is-error .status-pill {
      color: #fecdd3;
      background: rgba(244, 63, 94, 0.16);
      border: 1px solid rgba(251, 113, 133, 0.45);
    }

    .brand-title {
      font-family: 'Cinzel', 'Be Vietnam Pro', Georgia, serif;
      font-size: 26px;
      font-weight: 900;
      letter-spacing: 0.12em;
      line-height: 1.2;
      background: linear-gradient(135deg, var(--gold-1) 0%, var(--gold-2) 55%, var(--gold-3) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter: drop-shadow(0 2px 10px rgba(245, 158, 11, 0.25));
    }

    .brand-sub {
      margin-top: 4px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: rgba(253, 230, 138, 0.72);
    }

    .divider {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 18px auto 16px;
      max-width: 280px;
    }
    .divider-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(245, 196, 81, 0.55), transparent);
    }
    .divider-symbol {
      color: #fbbf24;
      font-size: 14px;
      line-height: 1;
    }

    .headline {
      font-size: 19px;
      font-weight: 800;
      color: #ffffff;
      margin-bottom: 10px;
    }

    .desc {
      font-size: 13.5px;
      line-height: 1.65;
      color: #cbd5e1;
      margin-bottom: 22px;
    }

    .desc strong {
      color: #fde68a;
      font-weight: 700;
    }

    .btn-close {
      width: 100%;
      padding: 13px 20px;
      border: none;
      border-radius: 14px;
      cursor: pointer;
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #09110f;
      background: linear-gradient(90deg, #f59e0b 0%, #facc15 50%, #f59e0b 100%);
      box-shadow: 0 8px 26px rgba(245, 158, 11, 0.35);
      transition: transform 0.14s ease, filter 0.14s ease;
    }
    .btn-close:hover {
      filter: brightness(1.08);
      transform: translateY(-1px);
    }
    .btn-close:active {
      transform: scale(0.99);
    }

    .fallback-hint {
      display: none;
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.25);
      font-size: 12px;
      line-height: 1.5;
      color: #a7f3d0;
    }
    .fallback-hint.visible {
      display: block;
    }

    .footer-note {
      margin-top: 16px;
      font-size: 11px;
      color: #94a3b8;
    }

    .kbd {
      display: inline-block;
      padding: 1px 6px;
      border-radius: 5px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #e2e8f0;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
    }
  </style>
</head>
<body>
  <div class="qi-orb one"></div>
  <div class="qi-orb two"></div>
  <div class="qi-orb three"></div>
  <div class="qi-orb four"></div>

  <main class="card __STATUS_CLASS__" role="status" aria-live="polite">
    <span class="corner tl"></span>
    <span class="corner tr"></span>
    <span class="corner bl"></span>
    <span class="corner br"></span>

    <div class="logo-stage">
      <div class="logo-halo"></div>
      <div class="logo-frame">
        <img src="data:image/png;base64,__LOGO_B64__" alt="Logo Pomodoro Tiên Lộ" />
      </div>
      <div class="status-badge">__BADGE_SVG__</div>
    </div>

    <div class="status-pill">__STATUS_PILL__</div>
    <h1 class="brand-title">POMODORO TIÊN LỘ</h1>
    <p class="brand-sub">Pomodoro Cultivation</p>

    <div class="divider" aria-hidden="true">
      <span class="divider-line"></span>
      <span class="divider-symbol">☯</span>
      <span class="divider-line"></span>
    </div>

    <h2 class="headline">__HEADING__</h2>
    <p class="desc">__DESCRIPTION__</p>

    <button id="closeTabBtn" type="button" class="btn-close">
      Đóng Tab &amp; Quay Lại Game
    </button>

    <div id="fallbackHint" class="fallback-hint">
      Trình duyệt chặn tự đóng tab — hãy nhấn <span class="kbd">Ctrl+W</span> (hoặc <span class="kbd">⌘W</span>) để đóng tab và quay lại game.
    </div>

    <p class="footer-note">
      Cửa sổ Pomodoro Tiên Lộ đã sẵn sàng • Phím tắt đóng tab: <span class="kbd">Ctrl+W</span> / <span class="kbd">⌘W</span>
    </p>
  </main>

  <script>
    (function () {
      var btn = document.getElementById('closeTabBtn');
      var hint = document.getElementById('fallbackHint');
      if (btn) {
        btn.addEventListener('click', function () {
          window.close();
          setTimeout(function () {
            if (hint) {
              hint.classList.add('visible');
            }
          }, 250);
        });
      }
    })();
  </script>
</body>
</html>"##;

    template
        .replace("__PAGE_TITLE__", page_title)
        .replace("__LOGO_B64__", &logo_b64)
        .replace("__STATUS_CLASS__", status_class)
        .replace("__BADGE_SVG__", badge_svg)
        .replace("__STATUS_PILL__", status_pill)
        .replace("__HEADING__", heading)
        .replace("__DESCRIPTION__", description)
}

#[tauri::command]
async fn authentik_desktop_oauth(
    app: tauri::AppHandle,
    auth_url: String,
) -> Result<String, String> {
    use tauri::Manager;
    use tauri_plugin_opener::OpenerExt;
    use tokio::io::{AsyncReadExt, AsyncWriteExt};
    use tokio::net::TcpListener;
    use tokio::time::{timeout, Duration};

    let listener = TcpListener::bind("127.0.0.1:42891")
        .await
        .map_err(|e| format!("Không thể mở cổng callback cục bộ 42891: {}", e))?;

    app.opener()
        .open_url(&auth_url, None::<&str>)
        .map_err(|e| format!("Không thể mở trình duyệt đăng nhập: {}", e))?;

    let accept_loop = async {
        loop {
            let (mut socket, _) = listener
                .accept()
                .await
                .map_err(|e| format!("Lỗi nhận callback: {}", e))?;

            let mut buf = [0u8; 4096];
            let n = socket
                .read(&mut buf)
                .await
                .map_err(|e| format!("Lỗi đọc callback: {}", e))?;
            let req = String::from_utf8_lossy(&buf[..n]);
            let first_line = req.lines().next().unwrap_or("");
            let path = first_line.split_whitespace().nth(1).unwrap_or("");

            if path.starts_with("/callback") {
                let is_error = path.contains("?error=") || path.contains("&error=");
                let html = build_oauth_callback_html(is_error);
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n{}",
                    html.len(),
                    html
                );
                let _ = socket.write_all(resp.as_bytes()).await;
                let _ = socket.flush().await;
                let _ = socket.shutdown().await;
                return Ok::<String, String>(path.to_string());
            } else {
                let _ = socket
                    .write_all(b"HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n")
                    .await;
            }
        }
    };

    let callback_path = timeout(Duration::from_secs(180), accept_loop)
        .await
        .map_err(|_| "Quá thời gian chờ đăng nhập Authentik (3 phút).".to_string())??;

    if let Some(win) = app.get_webview_window("main") {
        let _ = win.unminimize();
        let _ = win.set_focus();
    }

    Ok(callback_path)
}

#[tauri::command]
async fn download_and_install_update(
    app: tauri::AppHandle,
    download_url: String,
    asset_name: String,
) -> Result<(), String> {
    use tauri::Emitter;
    use tokio::io::AsyncWriteExt;

    let allowed_prefix = download_url.starts_with("https://github.com/anhdangtutien/pomodoro-cultivation/")
        || download_url.starts_with("https://objects.githubusercontent.com/")
        || download_url.starts_with("https://release-assets.githubusercontent.com/");
    if !allowed_prefix {
        return Err("Nguồn tải cập nhật không hợp lệ.".to_string());
    }

    let raw_name = asset_name
        .rsplit(['/', '\\'])
        .next()
        .unwrap_or("PomodoroCultivation-setup.exe");
    let sanitized: String = raw_name
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '.' || *c == '-' || *c == '_')
        .collect();
    let safe_name = if sanitized.is_empty() {
        "PomodoroCultivation-setup.exe".to_string()
    } else {
        sanitized
    };

    let dest_path = std::env::temp_dir().join(&safe_name);

    let client = reqwest::Client::builder()
        .user_agent("PomodoroCultivation-Updater/1.0.3")
        .build()
        .map_err(|e| format!("Không thể khởi tạo kết nối tải bản cập nhật: {}", e))?;

    let mut resp = client
        .get(&download_url)
        .send()
        .await
        .map_err(|e| format!("Không thể tải bản cập nhật: {}", e))?;

    if !resp.status().is_success() {
        return Err(format!("Máy chủ tải bản cập nhật trả về lỗi HTTP {}.", resp.status()));
    }

    let total = resp.content_length().unwrap_or(0);
    let mut file = tokio::fs::File::create(&dest_path)
        .await
        .map_err(|e| format!("Không thể tạo tệp tạm để cập nhật: {}", e))?;

    let mut downloaded: u64 = 0;
    let mut last_percent: i64 = -1;
    let mut last_emit_bytes: u64 = 0;

    while let Some(chunk) = resp
        .chunk()
        .await
        .map_err(|e| format!("Lỗi trong lúc tải dữ liệu cập nhật: {}", e))?
    {
        file.write_all(&chunk)
            .await
            .map_err(|e| format!("Lỗi ghi tệp cập nhật: {}", e))?;
        downloaded += chunk.len() as u64;

        let percent = if total > 0 {
            ((downloaded.saturating_mul(100)) / total).min(100) as u64
        } else {
            0
        };

        if percent as i64 != last_percent || downloaded.saturating_sub(last_emit_bytes) >= 262_144 {
            last_percent = percent as i64;
            last_emit_bytes = downloaded;
            let _ = app.emit(
                "update-download-progress",
                serde_json::json!({
                    "downloaded": downloaded,
                    "total": total,
                    "percent": percent,
                    "stage": "downloading"
                }),
            );
        }
    }

    file.flush()
        .await
        .map_err(|e| format!("Không thể hoàn tất tệp cập nhật: {}", e))?;
    drop(file);

    let _ = app.emit(
        "update-download-progress",
        serde_json::json!({
            "downloaded": downloaded,
            "total": total.max(downloaded),
            "percent": 100,
            "stage": "installing"
        }),
    );

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;

        let current_exe = std::env::current_exe()
            .map_err(|e| format!("Không xác định được đường dẫn ứng dụng hiện tại: {}", e))?;
        let pid = std::process::id();
        let escape_ps = |s: &str| s.replace('\'', "''");

        let installer_ps = escape_ps(&dest_path.to_string_lossy());
        let current_exe_ps = escape_ps(&current_exe.to_string_lossy());
        let ps_path = std::env::temp_dir().join("pomodoro_silent_update.ps1");
        let ps_self_ps = escape_ps(&ps_path.to_string_lossy());
        let lower_name = safe_name.to_ascii_lowercase();

        let install_step = if lower_name.ends_with("-setup.exe") {
            r#"
Start-Process -FilePath $installer -ArgumentList '/S' -Wait
$targetExe = Join-Path $env:LOCALAPPDATA 'Pomodoro Cultivation\Pomodoro Cultivation.exe'
if (Test-Path $targetExe) {
  Start-Process -FilePath $targetExe
} elseif (Test-Path $currentExe) {
  Start-Process -FilePath $currentExe
}
"#
        } else if lower_name.ends_with(".msi") {
            r#"
Start-Process -FilePath 'msiexec.exe' -ArgumentList @('/i', "`"$installer`"", '/qn', '/norestart') -Wait
$targetExe = Join-Path $env:LOCALAPPDATA 'Pomodoro Cultivation\Pomodoro Cultivation.exe'
if (Test-Path $targetExe) {
  Start-Process -FilePath $targetExe
} elseif (Test-Path $currentExe) {
  Start-Process -FilePath $currentExe
}
"#
        } else {
            r#"
Copy-Item -Path $installer -Destination $currentExe -Force
Start-Process -FilePath $currentExe
"#
        };

        let ps_script = format!(
            "$ErrorActionPreference = 'SilentlyContinue'\n\
$installer = '{installer}'\n\
$currentExe = '{current_exe}'\n\
$selfScript = '{self_script}'\n\
Wait-Process -Id {pid} -ErrorAction SilentlyContinue\n\
Start-Sleep -Milliseconds 500\n\
{install_step}\n\
Remove-Item -Path $installer -Force -ErrorAction SilentlyContinue\n\
Remove-Item -Path $selfScript -Force -ErrorAction SilentlyContinue\n",
            installer = installer_ps,
            current_exe = current_exe_ps,
            self_script = ps_self_ps,
            pid = pid,
            install_step = install_step,
        );

        std::fs::write(&ps_path, ps_script)
            .map_err(|e| format!("Không thể tạo script cập nhật tự động: {}", e))?;

        std::process::Command::new("powershell.exe")
            .args([
                "-NoProfile",
                "-ExecutionPolicy",
                "Bypass",
                "-WindowStyle",
                "Hidden",
                "-File",
                &ps_path.to_string_lossy(),
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn()
            .map_err(|e| format!("Không thể chạy tiến trình tự động cập nhật: {}", e))?;

        app.exit(0);
        return Ok(());
    }

    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&dest_path)
            .spawn()
            .map_err(|e| format!("Không thể mở gói cài đặt macOS: {}", e))?;
        return Ok(());
    }

    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    {
        Err("Hệ điều hành hiện tại chưa hỗ trợ cài đặt tự động trong app.".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_default_player,
            calculate_combat_power,
            run_battle_simulation,
            feed_gu_command,
            evolve_gu_command,
            feed_pet_command,
            perform_realm_breakthrough,
            authentik_desktop_oauth,
            download_and_install_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(test)]
mod tests {
    use super::{build_oauth_callback_html, encode_base64};

    #[test]
    fn test_encode_base64_rfc4648() {
        assert_eq!(encode_base64(b""), "");
        assert_eq!(encode_base64(b"f"), "Zg==");
        assert_eq!(encode_base64(b"fo"), "Zm8=");
        assert_eq!(encode_base64(b"foo"), "Zm9v");
        assert_eq!(encode_base64(b"foob"), "Zm9vYg==");
        assert_eq!(encode_base64(b"fooba"), "Zm9vYmE=");
        assert_eq!(encode_base64(b"foobar"), "Zm9vYmFy");
    }

    #[test]
    fn test_build_oauth_callback_html_variants() {
        for is_error in [false, true] {
            let html = build_oauth_callback_html(is_error);
            assert!(html.contains("data:image/png;base64,iVBOR"));
            assert!(html.contains("Pomodoro Tiên Lộ"));
            assert!(!html.contains("__PAGE_TITLE__"));
            assert!(!html.contains("__LOGO_B64__"));
            assert!(!html.contains("__STATUS_CLASS__"));
            assert!(!html.contains("__BADGE_SVG__"));
            assert!(!html.contains("__STATUS_PILL__"));
            assert!(!html.contains("__HEADING__"));
            assert!(!html.contains("__DESCRIPTION__"));
        }

        let success_html = build_oauth_callback_html(false);
        assert!(success_html.contains("is-success"));
        assert!(success_html.contains("Đăng Nhập Thành Công!"));

        let error_html = build_oauth_callback_html(true);
        assert!(error_html.contains("is-error"));
        assert!(error_html.contains("Đăng Nhập Chưa Hoàn Tất"));
    }
}
