use crate::models::AiFocusStatus;
use rand::{thread_rng, Rng};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CameraDetectionMetrics {
    pub face_detected: bool,
    pub eye_on_screen: bool,
    pub phone_detected: bool,
    pub phone_confidence: f32, // 0.0 -> 1.0
    pub current_status: AiFocusStatus,
    pub distraction_seconds: u32,
    pub consecutive_focus_seconds: u32,
}

impl Default for CameraDetectionMetrics {
    fn default() -> Self {
        Self {
            face_detected: true,
            eye_on_screen: true,
            phone_detected: false,
            phone_confidence: 0.0,
            current_status: AiFocusStatus::NhapDinh,
            distraction_seconds: 0,
            consecutive_focus_seconds: 0,
        }
    }
}

impl CameraDetectionMetrics {
    /// Đánh giá trạng thái học tập từ các chỉ số camera
    pub fn update(&mut self, face_detected: bool, eye_on_screen: bool, phone_detected: bool, phone_conf: f32) {
        self.face_detected = face_detected;
        self.eye_on_screen = eye_on_screen;
        self.phone_detected = phone_detected;
        self.phone_confidence = phone_conf;

        if phone_detected && phone_conf > 0.60 {
            self.current_status = AiFocusStatus::TamMaXamNhap;
            self.distraction_seconds += 1;
            self.consecutive_focus_seconds = 0;
        } else if !face_detected {
            self.current_status = AiFocusStatus::LyKhaiViTri;
            self.distraction_seconds += 1;
            self.consecutive_focus_seconds = 0;
        } else if !eye_on_screen {
            self.current_status = AiFocusStatus::TamThanBatDinh;
            self.distraction_seconds += 1;
        } else {
            self.current_status = AiFocusStatus::NhapDinh;
            self.consecutive_focus_seconds += 1;
            if self.distraction_seconds > 0 {
                self.distraction_seconds -= 1;
            }
        }
    }

    /// Giả lập trạng thái camera khi chưa cắm webcam vật lý hoặc chạy test
    pub fn simulate_tick(&mut self) {
        let mut rng = thread_rng();
        // 94% khả năng là đang học bình thường, 3% ngó nghiêng, 3% dính điện thoại
        let roll: f32 = rng.gen();
        if roll < 0.94 {
            self.update(true, true, false, 0.05);
        } else if roll < 0.97 {
            self.update(true, false, false, 0.1);
        } else {
            self.update(true, false, true, 0.85);
        }
    }
}
