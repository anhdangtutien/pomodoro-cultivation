import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  LogIn,
  UserPlus,
  AlertCircle,
  ShieldCheck,
  Play,
  Globe,
  LogOut,
  ChevronDown,
  Check,
} from 'lucide-react';
import { UserAccount } from '../types';
import {
  loginAccount,
  registerAccount,
  loadAllAccounts,
  saveUserAccount,
  setActiveSessionUsername,
  getSelectedServer,
  setSelectedServer,
} from '../utils/authStorage';
import {
  isSupabaseConfigured,
  loadAccountFromSupabase,
  supabaseSignInWithGoogle,
  supabaseSignInWithEmail,
  supabaseSignUpWithEmail,
  supabaseSendPasswordReset,
  getActiveSupabaseAuthUser,
  SupabaseAuthUser,
} from '../services/supabaseClient';
import {
  isAuthentikConfigured,
  startAuthentikLogin,
  handleAuthentikCallbackIfPresent,
} from '../services/authentikOAuth';
import { createEmptyProfile } from '../data/gachaPool';

interface AuthScreenProps {
  loggedInAccount: UserAccount | null;
  onLoginSuccess: (account: UserAccount) => void;
  onStartGame: (serverName: string) => void;
  onLogout: () => void;
}

const GAME_SERVERS = [
  { id: 'S1 - Thanh Vân Giới', status: 'Mới • Thông thoáng', dot: 'bg-emerald-400' },
  { id: 'S2 - Cổ Nguyệt Sơn', status: 'Đông đúc', dot: 'bg-amber-400' },
  { id: 'S3 - Thiên Nam Vực', status: 'Tân Thủ', dot: 'bg-cyan-400' },
  { id: 'S4 - Bắc Minh Băng Nguyên', status: 'Thông thoáng', dot: 'bg-emerald-400' },
];

export const AuthScreen: React.FC<AuthScreenProps> = ({
  loggedInAccount,
  onLoginSuccess,
  onStartGame,
  onLogout,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(() =>
    Object.keys(loadAllAccounts()).length === 0 ? 'register' : 'login'
  );
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);

  const [selectedServer, setServer] = useState<string>(() => getSelectedServer());
  const [showServerList, setShowServerList] = useState<boolean>(false);

  const supabaseReady = isSupabaseConfigured();
  const authentikReady = isAuthentikConfigured();

  const completeAuthentikUser = async (userInfo: {
    sub: string;
    preferred_username?: string;
    name?: string;
    email?: string;
  }) => {
    setLoadingMsg('Đang tải dữ liệu đạo hữu...');

    const normalizedEmail = userInfo.email?.trim().toLowerCase();
    const authSub = normalizedEmail ? `email:${normalizedEmail}` : `authentik:${userInfo.sub}`;
    const legacySub = `authentik:${userInfo.sub}`;
    const displayName =
      userInfo.preferred_username || userInfo.name || userInfo.email || 'Đạo Hữu';

    const cloudAcc =
      (await loadAccountFromSupabase(authSub)) ||
      (normalizedEmail ? await loadAccountFromSupabase(legacySub) : null);
    if (cloudAcc) {
      const unified = { ...cloudAcc, authSubject: authSub };
      saveUserAccount(unified);
      setActiveSessionUsername(unified.username);
      setLoadingMsg(null);
      onLoginSuccess(unified);
      return;
    }

    const allLocal = loadAllAccounts();
    const localMatch = Object.values(allLocal).find(
      (a) => a.authSubject === authSub || a.authSubject === legacySub
    );
    if (localMatch) {
      const unified = { ...localMatch, authSubject: authSub };
      saveUserAccount(unified);
      setActiveSessionUsername(unified.username);
      setLoadingMsg(null);
      onLoginSuccess(unified);
      return;
    }

    const freshAccount: UserAccount = {
      username: displayName,
      password: '',
      authSubject: authSub,
      authProvider: 'authentik',
      onboardingStep: 'role',
      profile: createEmptyProfile(displayName, 'NguThu'),
      gachaPity: 0,
    };
    saveUserAccount(freshAccount);
    setActiveSessionUsername(freshAccount.username);
    setLoadingMsg(null);
    onLoginSuccess(freshAccount);
  };

  // Xử lý OAuth2 Callback từ Authentik nếu URL có ?code=... (chế độ Web)
  useEffect(() => {
    let mounted = true;
    handleAuthentikCallbackIfPresent()
      .then(async (userInfo) => {
        if (!userInfo || !mounted) return;
        await completeAuthentikUser(userInfo);
      })
      .catch((err: any) => {
        if (mounted) {
          setError(err?.message || 'Lỗi xác thực OAuth2.');
          setLoadingMsg(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, [onLoginSuccess]);

  const handleAuthentikClick = async () => {
    setError(null);
    if (!authentikReady) {
      setError('Cổng Authentik chưa được cấu hình trong file .env.');
      return;
    }
    try {
      setLoadingMsg('Đã mở trình duyệt đăng nhập Authentik — vui lòng hoàn tất trên trình duyệt...');
      const desktopUser = await startAuthentikLogin();
      if (desktopUser) {
        await completeAuthentikUser(desktopUser);
      }
    } catch (err: any) {
      setLoadingMsg(null);
      setError(err?.message || 'Không thể kết nối Authentik.');
    }
  };

  const completeSupabaseUser = async (sbUser: SupabaseAuthUser) => {
    setLoadingMsg('Đang tải hồ sơ từ Supabase Cloud...');
    const normalizedEmail = sbUser.email?.trim().toLowerCase();
    const authSub = normalizedEmail ? `email:${normalizedEmail}` : `supabase:${sbUser.id}`;
    const legacySub = `supabase:${sbUser.id}`;
    const displayName = sbUser.displayName || 'Đạo Hữu';

    const cloudAcc =
      (await loadAccountFromSupabase(authSub)) ||
      (normalizedEmail ? await loadAccountFromSupabase(legacySub) : null);
    if (cloudAcc) {
      const unified = { ...cloudAcc, authSubject: authSub };
      saveUserAccount(unified);
      setActiveSessionUsername(unified.username);
      setLoadingMsg(null);
      onLoginSuccess(unified);
      return;
    }

    const allLocal = loadAllAccounts();
    const localMatch = Object.values(allLocal).find(
      (a) => a.authSubject === authSub || a.authSubject === legacySub
    );
    if (localMatch) {
      const unified = { ...localMatch, authSubject: authSub };
      saveUserAccount(unified);
      setActiveSessionUsername(unified.username);
      setLoadingMsg(null);
      onLoginSuccess(unified);
      return;
    }

    const freshAccount: UserAccount = {
      username: displayName,
      password: '',
      authSubject: authSub,
      authProvider: 'authentik',
      onboardingStep: 'role',
      profile: createEmptyProfile(displayName, 'NguThu'),
      gachaPity: 0,
    };
    saveUserAccount(freshAccount);
    setActiveSessionUsername(freshAccount.username);
    setLoadingMsg(null);
    onLoginSuccess(freshAccount);
  };

  // Kiểm tra callback Web của Supabase Auth nếu đang chạy trên trình duyệt
  useEffect(() => {
    if (!supabaseReady || loggedInAccount) return;
    let mounted = true;
    const url = new URL(window.location.href);
    if (url.searchParams.has('code') && !localStorage.getItem('authentik_pkce_verifier')) {
      getActiveSupabaseAuthUser().then((sbUser) => {
        if (sbUser && mounted) {
          completeSupabaseUser(sbUser);
        }
      });
    }
    return () => {
      mounted = false;
    };
  }, [supabaseReady, loggedInAccount]);

  const handleSupabaseGoogleClick = async () => {
    setError(null);
    setInfoMsg(null);
    if (!supabaseReady) {
      setError('Chưa cấu hình Supabase trong file .env.');
      return;
    }
    try {
      setLoadingMsg('Đã mở trình duyệt đăng nhập Google — vui lòng chọn Gmail trên trình duyệt...');
      const sbUser = await supabaseSignInWithGoogle();
      if (sbUser) {
        await completeSupabaseUser(sbUser);
      }
    } catch (err: any) {
      setLoadingMsg(null);
      setError(err?.message || 'Không thể đăng nhập bằng Google qua Supabase.');
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfoMsg(null);
    if (!supabaseReady) {
      setError('Chưa cấu hình Supabase để gửi email khôi phục.');
      return;
    }
    const email = username.trim();
    if (!email.includes('@')) {
      setError('Vui lòng nhập địa chỉ Email vào ô phía trên trước khi bấm Quên mật khẩu.');
      return;
    }
    try {
      setLoadingMsg('Đang gửi email khôi phục mật khẩu...');
      await supabaseSendPasswordReset(email);
      setLoadingMsg(null);
      setInfoMsg(`✅ Đã gửi link đặt lại mật khẩu tới ${email}! Vui lòng kiểm tra hộp thư (hoặc Spam).`);
    } catch (err: any) {
      setLoadingMsg(null);
      setError(err?.message || 'Không thể gửi email khôi phục.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const input = username.trim();
    // Nếu nhập Email (@) và Supabase sẵn sàng -> dùng Supabase Auth 24/7!
    if (input.includes('@') && supabaseReady) {
      try {
        if (password.length < 6) {
          setError('Tài khoản Email trên Supabase yêu cầu mật khẩu tối thiểu 6 ký tự.');
          return;
        }
        setLoadingMsg(mode === 'register' ? 'Đang đăng ký tài khoản Email...' : 'Đang đăng nhập Supabase...');
        if (mode === 'register') {
          const { user, needsEmailConfirm } = await supabaseSignUpWithEmail(input, password);
          setLoadingMsg(null);
          if (needsEmailConfirm) {
            setInfoMsg(`✅ Đã tạo tài khoản! Vui lòng mở email ${input} để xác nhận rồi đăng nhập.`);
            setMode('login');
            return;
          }
          if (user) {
            await completeSupabaseUser(user);
            return;
          }
        } else {
          const user = await supabaseSignInWithEmail(input, password);
          await completeSupabaseUser(user);
          return;
        }
      } catch (err: any) {
        setLoadingMsg(null);
        setError(err?.message || 'Lỗi xác thực Supabase Email.');
        return;
      }
    }

    const res =
      mode === 'register'
        ? registerAccount(username, password)
        : loginAccount(username, password);

    if (!res.ok) {
      // Nếu đăng nhập không thấy trên máy local, thử tìm bản save trên Supabase Cloud!
      if (mode === 'login' && supabaseReady && username.trim().length >= 3) {
        setLoadingMsg('Đang tìm tài khoản trên Cloud...');
        const sub = `local:${username.trim().toLowerCase()}`;
        const cloudAcc = await loadAccountFromSupabase(sub);
        setLoadingMsg(null);
        if (cloudAcc) {
          const restored: UserAccount = { ...cloudAcc, password };
          saveUserAccount(restored);
          setActiveSessionUsername(restored.username);
          onLoginSuccess(restored);
          return;
        }
      }
      setError(res.error);
      return;
    }

    if (mode === 'login' && supabaseReady) {
      setLoadingMsg('Đang đồng bộ hồ sơ...');
      const sub = res.account.authSubject || `local:${res.account.username.toLowerCase()}`;
      const cloudAcc = await loadAccountFromSupabase(sub);
      setLoadingMsg(null);
      if (cloudAcc) {
        const merged = { ...res.account, ...cloudAcc, password: res.account.password };
        saveUserAccount(merged);
        onLoginSuccess(merged);
        return;
      }
    }

    onLoginSuccess(res.account);
  };

  const handleChooseServer = (srvId: string) => {
    setServer(srvId);
    setSelectedServer(srvId);
    setShowServerList(false);
  };

  return (
    <div className="min-h-screen bg-[#050a09] text-slate-100 flex items-center justify-center p-6 relative overflow-hidden select-none">
      {/* Full-Screen Scenic Xianxia Title Backdrop */}
      <img
        src="/assets/dong-phu-bg.jpg"
        alt="Pomodoro Tiên Lộ"
        className="fixed inset-0 w-full h-full object-cover opacity-55 scale-105"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[#050a09]/70 via-[#050a09]/55 to-[#050a09]/95 pointer-events-none" />

      {/* ================================================================= */}
      {/* TRẠNG THÁI 2: ĐÃ ĐĂNG NHẬP -> MÀN HÌNH CHỜ (CHỌN SERVER + BẮT ĐẦU)*/}
      {/* ================================================================= */}
      {loggedInAccount ? (
        <>
          {/* Góc trên phải: Thông tin tài khoản + Đăng Xuất để đổi tài khoản */}
          <div className="fixed top-5 right-5 z-20 flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-black/70 border border-amber-500/30 backdrop-blur-xl text-xs shadow-lg">
            <span className="text-slate-300">
              Đạo hiệu: <strong className="text-amber-300">{loggedInAccount.username}</strong>
            </span>
            <span className="text-slate-600">|</span>
            <button
              type="button"
              onClick={onLogout}
              className="text-rose-300 hover:text-rose-200 font-semibold flex items-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng Xuất
            </button>
          </div>

          <div className="w-full max-w-md relative z-10 flex flex-col items-center text-center space-y-8">
            {/* Game Title Emblem */}
            <div className="space-y-2.5">
              <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(245,158,11,0.45)]">
                <img
                  src="/assets/game-logo.png"
                  alt="Pomodoro Tiên Lộ"
                  className="w-full h-full object-cover"
                />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-widest gold-text font-xianxia drop-shadow-lg">
                POMODORO TIÊN LỘ
              </h1>
              <p className="text-xs tracking-[0.22em] uppercase text-amber-200/80 font-semibold">
                Pomodoro Cultivation
              </p>
            </div>

            {/* CHỈ 2 TÙY CHỌN: CHỌN SERVER & BẮT ĐẦU */}
            <div className="w-full xianxia-panel rounded-2xl p-6 space-y-4 shadow-2xl">
              {/* 1. Chọn Server */}
              <div className="relative text-left">
                <button
                  type="button"
                  onClick={() => setShowServerList(!showServerList)}
                  className="w-full px-4 py-3 rounded-xl bg-black/70 hover:bg-black/85 border border-amber-500/40 flex items-center justify-between transition"
                >
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                        Giới Vực (Server)
                      </span>
                      <span className="text-sm font-bold text-white flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                        {selectedServer}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-amber-300 transition-transform ${
                      showServerList ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showServerList && (
                  <div className="mt-2 rounded-xl border border-amber-500/35 bg-[#07110f]/98 overflow-hidden shadow-2xl divide-y divide-slate-800/80">
                    {GAME_SERVERS.map((srv) => {
                      const active = selectedServer === srv.id;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => handleChooseServer(srv.id)}
                          className={`w-full px-4 py-2.5 flex items-center justify-between text-xs transition ${
                            active
                              ? 'bg-amber-500/15 text-amber-200 font-bold'
                              : 'text-slate-300 hover:bg-white/5'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${srv.dot}`} />
                            {srv.id}
                          </span>
                          <span className="flex items-center gap-2 text-[10px] text-slate-400">
                            {srv.status}
                            {active && <Check className="w-3.5 h-3.5 text-amber-400" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Bắt Đầu Trò Chơi */}
              <button
                type="button"
                onClick={() => onStartGame(selectedServer)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-base tracking-wide flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(245,158,11,0.45)] transition transform active:scale-[0.99]"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>BẮT ĐẦU TRÒ CHƠI</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ================================================================= */
        /* TRẠNG THÁI 1: CHƯA ĐĂNG NHẬP -> FORM ĐĂNG NHẬP / ĐĂNG KÝ SẠCH SẼ */
        /* ================================================================= */
        <div className="w-full max-w-md xianxia-panel rounded-2xl p-7 shadow-2xl relative z-10">
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-20 h-20 rounded-2xl overflow-hidden mb-3 shadow-[0_0_30px_rgba(245,158,11,0.4)]">
              <img
                src="/assets/game-logo.png"
                alt="Pomodoro Tiên Lộ"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-2xl font-black tracking-widest gold-text font-xianxia">
              POMODORO TIÊN LỘ
            </h1>
            <p className="text-[11px] uppercase tracking-[0.2em] text-amber-200/75 font-semibold mt-0.5">
              Pomodoro Cultivation
            </p>
          </div>

          {loadingMsg && (
            <div className="mb-4 p-3 rounded-xl bg-cyan-950/60 border border-cyan-700 text-cyan-200 text-xs text-center animate-pulse">
              ⏳ {loadingMsg}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-700 text-red-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 text-xs">
              {infoMsg}
            </div>
          )}

          {/* Nút Đăng Nhập Google (Supabase Cloud 24/7) + Authentik SSO */}
          <div className="space-y-2 mb-4">
            {supabaseReady && (
              <button
                type="button"
                onClick={handleSupabaseGoogleClick}
                className="w-full py-2.5 rounded-xl border border-slate-300/30 bg-white/95 hover:bg-white text-slate-900 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <span className="text-sm font-black text-blue-600">G</span>
                <span>Đăng Nhập Bằng Google (Cloud 24/7)</span>
              </button>
            )}

            {authentikReady && (
              <button
                type="button"
                onClick={handleAuthentikClick}
                className="w-full py-2.5 rounded-xl border border-amber-500/60 bg-gradient-to-r from-amber-600/30 to-orange-600/30 hover:from-amber-600/45 hover:to-orange-600/45 text-amber-200 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Đăng Nhập Bằng Authentik SSO</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 my-3.5">
            <div className="h-px flex-1 bg-amber-500/20" />
            <span className="text-[10px] uppercase tracking-wider text-slate-400">
              Hoặc Email / Đạo Hiệu
            </span>
            <div className="h-px flex-1 bg-amber-500/20" />
          </div>

          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-black/60 border border-slate-800 mb-4">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                mode === 'login'
                  ? 'xianxia-tab-active font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Đăng Nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                mode === 'register'
                  ? 'xianxia-tab-active font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Đăng Ký Mới
            </button>
          </div>

          {/* Login / Register Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-amber-200/90 mb-1">
                Email hoặc Đạo Hiệu
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập Email (Cloud) hoặc Đạo hiệu..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/70 border border-slate-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-slate-600 transition"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-amber-200/90">
                  Mật Khẩu
                </label>
                {mode === 'login' && supabaseReady && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] text-cyan-300 hover:text-cyan-200 underline underline-offset-2 transition"
                  >
                    Quên mật khẩu?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu (tối thiểu 6 ký tự với Email)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/70 border border-slate-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder-slate-600 transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs shadow-lg transition"
            >
              {mode === 'register' ? '✨ Đăng Ký Tài Khoản Mới' : '🚪 Đăng Nhập'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
