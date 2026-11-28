mod app;
mod net;

use app::PomodoroApp;
use eframe::egui;

fn main() -> eframe::Result<()> {
    // Khoi tao Tokio runtime chay song song de xu ly WebSocket network
    let rt = tokio::runtime::Runtime::new().expect("Khong the khoi tao Tokio runtime");
    let _guard = rt.enter();

    let native_options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([1100.0, 750.0])
            .with_min_inner_size([850.0, 600.0])
            .with_title("Đạo Tâm Quyết - Pomodoro Tu Tiên & Luyện Cổ Chống Brainrot"),
        ..Default::default()
    };

    eframe::run_native(
        "Đạo Tâm Quyết - Immortal Focus",
        native_options,
        Box::new(|cc| Ok(Box::new(PomodoroApp::new(cc)))),
    )
}
