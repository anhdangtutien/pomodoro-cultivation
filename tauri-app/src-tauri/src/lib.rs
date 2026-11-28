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

#[tauri::command]
async fn authentik_desktop_oauth(
    app: tauri::AppHandle,
    auth_url: String,
) -> Result<String, String> {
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
                let html = "<!doctype html><html><head><meta charset='utf-8'><title>Pomodoro Tu Tiên — Pomodoro Cultivation</title></head><body style='background:#06110f;color:#fef08a;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center'><div><h2>&#9989; Đăng nhập Pomodoro Tu Tiên thành công!</h2><p style='color:#a7f3d0'>Bạn có thể đóng tab trình duyệt này và quay lại game.</p></div></body></html>";
                let resp = format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
                    html.len(),
                    html
                );
                let _ = socket.write_all(resp.as_bytes()).await;
                let _ = socket.shutdown().await;
                return Ok::<String, String>(path.to_string());
            } else {
                let _ = socket
                    .write_all(b"HTTP/1.1 204 No Content\r\nConnection: close\r\n\r\n")
                    .await;
            }
        }
    };

    timeout(Duration::from_secs(180), accept_loop)
        .await
        .map_err(|_| "Quá thời gian chờ đăng nhập Authentik (3 phút).".to_string())?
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
            authentik_desktop_oauth
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
