import { useState, useEffect } from 'react';
import {
  PlayerProfile,
  Faction,
  AiFocusStatus,
  LeaderboardEntry,
  UserAccount,
  GachaReward,
} from './types';
import { AuthScreen } from './components/AuthScreen';
import { WebLandingPage } from './components/WebLandingPage';
import { OnboardingFlow } from './components/OnboardingFlow';
import { SanctuaryHome } from './components/SanctuaryHome';
import { CameraFeed } from './components/CameraFeed';
import { PomodoroTimer } from './components/PomodoroTimer';
import { CharacterProfileView } from './components/CharacterProfileView';
import { CompanionView } from './components/CompanionView';
import { StoryView } from './components/StoryView';
import { GachaView } from './components/GachaView';
import { PvPArena } from './components/PvPArena';
import { LeaderboardView } from './components/LeaderboardView';
import { InventoryView } from './components/InventoryView';
import { SanctuaryHubView, AVATAR_FRAMES } from './components/SanctuaryHubView';
import { TribulationOverlay } from './components/TribulationOverlay';
import { XiangqiView } from './components/XiangqiView';
import {
  getActiveSessionUsername,
  loadAllAccounts,
  saveUserAccount,
  setActiveSessionUsername,
  getSelectedServer,
  getServerCode,
  buildServerSubject,
  loadLocalAccountForServer,
  validateCharacterName,
  MAX_CHARACTER_NAME_LEN,
} from './utils/authStorage';
import {
  isSupabaseConfigured,
  syncAccountToSupabase,
  loadAccountFromSupabase,
  fetchCloudLeaderboard,
  supabaseSignOut,
} from './services/supabaseClient';
import { createEmptyProfile, normalizeProfileGuLevels } from './data/gachaPool';
import { getCharacterAvatar } from './utils/petAssets';
import {
  rollInitialAptitude,
  getAptitudeDisplayName,
  createInitialStoryState,
} from './data/storyEngine';
import {
  getRealmInfo,
  computeNextRealm,
  getBreakthroughRequirement,
  computeBreakthroughSuccessChance,
  modifyBreakthroughItem,
  computeCurrentStamina,
} from './data/realmSystem';
import {
  X,
} from 'lucide-react';
import {
  BeQuanIcon,
  LinhThuIcon,
  CoTrungIcon,
  CotTruyenIcon,
  TuBaoBonIcon,
  LoiDaiIcon,
  PhongThanIcon,
  TuiDoIcon,
  LuyenDoIcon,
  CuaHangIcon,
  KyDaoIcon,
  CurrencyIcon,
} from './components/XianxiaIcons';
import confetti from 'canvas-confetti';

const baseLeaderboard: LeaderboardEntry[] = [
  {
    rank: 1,
    player_id: 'bot-1',
    username: 'Hàn Lập (Hàn Thỏ Đế)',
    faction: 'NguThu',
    realm_name: 'Nguyên Anh Kỳ',
    combat_power: 8445,
    elo_rating: 2780,
    win_loss: [135, 8],
    streak_days: 85,
  },
  {
    rank: 2,
    player_id: 'bot-2',
    username: 'Cổ Nguyệt Phương Nguyên',
    faction: 'CoSu',
    realm_name: 'Lục Chuyển Cổ Tiên',
    combat_power: 7920,
    elo_rating: 2850,
    win_loss: [142, 3],
    streak_days: 99,
  },
  {
    rank: 3,
    player_id: 'bot-3',
    username: 'Tiêu Viêm (Viêm Đế)',
    faction: 'NguThu',
    realm_name: 'Cửu Chuyển Kim Đan',
    combat_power: 6200,
    elo_rating: 2350,
    win_loss: [92, 21],
    streak_days: 38,
  },
  {
    rank: 4,
    player_id: 'bot-4',
    username: 'Bạch Ngưng Băng',
    faction: 'CoSu',
    realm_name: 'Ngũ Chuyển Đỉnh Phong',
    combat_power: 5890,
    elo_rating: 2400,
    win_loss: [98, 19],
    streak_days: 45,
  },
];

type ModalId =
  | null
  | 'TuLuyen'
  | 'NhanVat'
  | 'DongHanh'
  | 'CotTruyen'
  | 'Gacha'
  | 'LoiDai'
  | 'KyDao'
  | 'BangPhongThan'
  | 'KhoDo'
  | 'LuyenDo'
  | 'CuaHang'
  | 'SuKien';

function computeProfileRealm(profile: PlayerProfile): string {
  return getRealmInfo(profile).name;
}

function computeProfileCombatPower(profile: PlayerProfile): number {
  const realmInfo = getRealmInfo(profile);
  const realmBase = 850 + realmInfo.cpBonus;
  const compPower =
    profile.faction === 'NguThu'
      ? profile.active_pets.reduce(
          (sum, p) => sum + Math.floor(p.hp / 2 + p.atk * 3 + p.def * 2 + p.spd * 2),
          0
        )
      : profile.active_gus.reduce(
          (sum, g) =>
            sum + Math.floor(g.hp_bonus / 2 + g.atk_bonus * 3 + g.def_bonus * 2 + g.chuyen * 50),
          0
        );
  return realmBase + compPower + profile.current_streak_days * 20;
}

export function App() {
  // Tự khôi phục phiên đã đăng nhập (nếu có) theo đúng Server đã chọn, nhưng LUÔN dừng ở Màn Hình Chờ
  const [currentServer, setCurrentServer] = useState<string>(() => getSelectedServer());
  const [account, setAccount] = useState<UserAccount | null>(() => {
    const activeUser = getActiveSessionUsername();
    if (!activeUser) return null;
    const srv = getSelectedServer();
    const srvAcc = loadLocalAccountForServer(activeUser, srv);
    if (srvAcc) return srvAcc;
    const all = loadAllAccounts();
    return all[activeUser] || null;
  });
  const [hasEnteredGame, setHasEnteredGame] = useState<boolean>(false);
  const [cloudLeaderboard, setCloudLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'local' | 'syncing' | 'synced'>(
    isSupabaseConfigured() ? 'synced' : 'local'
  );

  const isDesktopTauri =
    typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
  const [showWebLanding, setShowWebLanding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if ('__TAURI_INTERNALS__' in window) return false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('play') === '1') return false;
    } catch {
      // ignore
    }
    return true;
  });

  // null = Đang ở Động Phủ Mặc Định (Home)
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [homeInspectId, setHomeInspectId] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AiFocusStatus>('NhapDinh');
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [showPatchNotes, setShowPatchNotes] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dao_tam_seen_patch_1_0_4') !== '1';
    } catch {
      return false;
    }
  });
  const [pendingTribulation, setPendingTribulation] = useState<{
    artifactId: string;
    artifactName: string;
    artifactIcon: string;
    targetRealmLabel: string;
    isLegendary: boolean;
    itemsUsed: number;
    succeeded: boolean;
    chancePct: number;
  } | null>(null);
  const [breakthroughPrep, setBreakthroughPrep] = useState<{
    artifactId: string;
    artifactName: string;
    artifactIcon: string;
    targetRealmLabel: string;
    isLegendary: boolean;
    owned: number;
    fromMajorTier: number;
    minRequired: number;
    itemsToUse: number;
    daoYSpend?: 0 | 20 | 40 | 60;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(
    'Chào mừng đạo hữu trở về Động Phủ! Bấm vào Pet để vuốt ve hoặc chọn icon bên phải.'
  );

  // Tự động chuẩn hóa các Cổ Trùng từ bản lưu cũ về đúng hệ thống Chuyển & 5 Tiểu Giai chuẩn hiện tại
  useEffect(() => {
    if (!account) return;
    const { profile: normalizedProfile, normalizedCount, adjustedLevelCount } =
      normalizeProfileGuLevels(account.profile);
    if (normalizedCount > 0) {
      setAccount((prev) => (prev ? { ...prev, profile: normalizedProfile } : null));
      if (adjustedLevelCount > 0) {
        setToast(
          `⚖️ Đã tự động chuẩn hóa ${adjustedLevelCount} Cổ Trùng về đúng cấp Chuyển & Tiểu Giai chuẩn hiện tại!`
        );
      }
    }
  }, [account]);

  // Tự động lưu local + đồng bộ Supabase Cloud (debounce 1s) — tách riêng theo từng Server!
  useEffect(() => {
    if (!account) return;
    saveUserAccount(account, currentServer);

    if (!isSupabaseConfigured()) {
      setCloudSyncStatus('local');
      return;
    }

    setCloudSyncStatus('syncing');
    const timer = setTimeout(() => {
      const realm = computeProfileRealm(account.profile);
      const cp = computeProfileCombatPower(account.profile);
      syncAccountToSupabase(account, realm, cp).then((ok) => {
        setCloudSyncStatus(ok ? 'synced' : 'local');
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [account, currentServer]);

  // Tự động hồi Thể Lực thụ động rất chậm (1 ⚡ / 20 phút) để UI cập nhật chuẩn xác
  const [staminaNow, setStaminaNow] = useState<number>(() => Date.now());
  const [renameInput, setRenameInput] = useState<string>('');
  const [renameError, setRenameError] = useState<string | null>(null);
  useEffect(() => {
    const id = window.setInterval(() => setStaminaNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Tải Bảng Phong Thần CÙNG SERVER từ Supabase Cloud khi mở Bảng Xếp Hạng
  useEffect(() => {
    if (activeModal === 'BangPhongThan' && isSupabaseConfigured()) {
      fetchCloudLeaderboard(currentServer).then((entries) => {
        setCloudLeaderboard(entries);
      });
    }
  }, [activeModal, currentServer]);

  const addToast = (msg: string) => {
    setToast(msg);
  };

  const handleLogout = () => {
    supabaseSignOut();
    setActiveSessionUsername(null);
    setAccount(null);
    setHasEnteredGame(false);
    setActiveModal(null);
  };

  if (showWebLanding) {
    return <WebLandingPage onPlayWeb={() => setShowWebLanding(false)} />;
  }

  if (!account || !hasEnteredGame) {
    return (
      <div className="relative">
        {!isDesktopTauri && (
          <button
            type="button"
            onClick={() => setShowWebLanding(true)}
            className="fixed top-4 left-4 z-50 px-3.5 py-2 rounded-xl bg-black/75 hover:bg-black/90 border border-amber-400/45 text-amber-200 text-xs font-bold backdrop-blur-md shadow-lg transition cursor-pointer"
          >
            🌐 Trang Chủ &amp; Tải Game
          </button>
        )}
        <AuthScreen
          loggedInAccount={account}
          onLoginSuccess={(acc) => {
            setAccount(acc);
            setHasEnteredGame(false); // Chuyển sang Màn Hình Chờ (Chọn Server + Bắt Đầu)
          }}
          onStartGame={async (serverName) => {
            setCurrentServer(serverName);
            if (account) {
              const baseSub = account.authSubject || `local:${account.username.toLowerCase()}`;
              const serverSubject = buildServerSubject(baseSub, serverName);
              const serverCode = getServerCode(serverName);

              // 1. Kiểm tra bản lưu riêng của Server này (Local & Supabase Cloud)
              const localServerAcc = loadLocalAccountForServer(account.username, serverName);
              const cloudServerAcc = isSupabaseConfigured()
                ? await loadAccountFromSupabase(serverSubject)
                : null;

              if (cloudServerAcc) {
                const mergedAcc: UserAccount = {
                  ...cloudServerAcc,
                  password: account.password,
                  authSubject: serverSubject,
                  profile: { ...cloudServerAcc.profile, server_id: serverCode },
                };
                setAccount(mergedAcc);
              } else if (localServerAcc) {
                setAccount({
                  ...localServerAcc,
                  authSubject: serverSubject,
                  profile: { ...localServerAcc.profile, server_id: serverCode },
                });
              } else {
                // Server mới chưa có nhân vật -> tạo tài khoản/nhân vật hoàn toàn mới cho Server này!
                const freshProfile = createEmptyProfile(account.username, 'NguThu');
                freshProfile.server_id = serverCode;
                const freshAcc: UserAccount = {
                  username: account.username,
                  password: account.password,
                  authSubject: serverSubject,
                  authProvider: account.authProvider,
                  onboardingStep: 'role',
                  profile: freshProfile,
                  gachaPity: 0,
                };
                saveUserAccount(freshAcc, serverName);
                setAccount(freshAcc);
              }
            }
            setHasEnteredGame(true);
            setActiveModal(null);
            addToast(`Chào mừng đạo hữu bước vào [${serverName}]! (Tài khoản độc lập theo Server)`);
          }}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  if (account.onboardingStep !== 'done') {
    return (
      <OnboardingFlow
        username={account.username}
        step={account.onboardingStep}
        selectedFaction={account.profile.faction}
        aptitudeTier={account.profile.aptitude_tier}
        onSelectRole={(faction: Faction, characterName: string, avatarId?: string) => {
          const rolledTier = rollInitialAptitude();
          setAccount((prev) =>
            prev
              ? {
                  ...prev,
                  onboardingStep: 'starter_gacha',
                  profile: {
                    ...prev.profile,
                    username: characterName,
                    faction,
                    aptitude_tier: rolledTier,
                    linh_can: getAptitudeDisplayName(faction, rolledTier),
                    story: prev.profile.story || createInitialStoryState(),
                    avatar_id: avatarId || 'pham-nhan-nam',
                  },
                }
              : null
          );
        }}
        onCompleteStarterGacha={(reward: GachaReward) => {
          setAccount((prev) => {
            if (!prev) return null;
            const nextProfile = { ...prev.profile };
            if (reward.kind === 'pet' && reward.pet) {
              nextProfile.active_pets = [reward.pet];
            } else if (reward.kind === 'gu' && reward.gu) {
              nextProfile.active_gus = [reward.gu];
            }
            return {
              ...prev,
              onboardingStep: 'done',
              profile: nextProfile,
            };
          });
          setActiveModal(null); // Vào thẳng Động Phủ mặc định!
          addToast(`🎉 Đã đón [${reward.name}] (${reward.rarity}) về Động Phủ!`);
        }}
      />
    );
  }

  const profile = account.profile;
  const nameValidation = validateCharacterName(profile.username);
  const needsForcedRename = !nameValidation.valid;
  const charAvatar = getCharacterAvatar(profile.faction, profile.avatar_id);

  const setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>> = (updater) => {
    setAccount((prev) => {
      if (!prev) return null;
      const nextProfile =
        typeof updater === 'function' ? updater(prev.profile) : updater;
      return { ...prev, profile: nextProfile };
    });
  };

  const setPity = (newPity: number) => {
    setAccount((prev) => (prev ? { ...prev, gachaPity: newPity } : null));
  };

  const currentCp = computeProfileCombatPower(profile);
  const realmDisplay = computeProfileRealm(profile);
  const tuViPercent = Math.min(100, (profile.tu_vi_exp / profile.tu_vi_max) * 100);

  const finalizeMajorBreakthrough = (
    artifactId: string,
    artifactName: string,
    itemsUsed: number,
    succeeded: boolean
  ) => {
    setPendingTribulation(null);
    setProfile((prev) => {
      if (!succeeded) {
        const lostItems =
          itemsUsed <= 1 ? (Math.random() < 0.5 ? 1 : 0) : Math.floor(itemsUsed * 0.5);
        const keptItems = Math.max(0, itemsUsed - lostItems);
        const updated =
          lostItems > 0 ? modifyBreakthroughItem({ ...prev }, artifactId, -lostItems) : { ...prev };
        const lossExp = Math.floor(updated.tu_vi_max * 0.2);
        updated.tu_vi_exp = Math.max(0, updated.tu_vi_exp - lossExp);
        addToast(
          `💥 ĐỘ KIẾP THẤT BẠI! Chỉ tiêu hao ${lostItems}/${itemsUsed} ${artifactName} (giữ lại ${keptItems} vật phẩm) & tổn hao ${lossExp} Tu Vi (20%), giữ nguyên cảnh giới!`
        );
        return updated;
      }

      const updated = modifyBreakthroughItem({ ...prev }, artifactId, -Math.max(1, itemsUsed));

      const currentRaw = updated.faction === 'NguThu' ? updated.nguthu_realm : updated.cosu_realm;
      const { nextRealm, label, isLegendary } = computeNextRealm(updated.faction, currentRaw);

      updated.tu_vi_exp = Math.max(0, updated.tu_vi_exp - updated.tu_vi_max);
      updated.tu_vi_max = Math.floor(updated.tu_vi_max * 1.55);

      if (updated.faction === 'NguThu') {
        updated.nguthu_realm = nextRealm;
      } else {
        updated.cosu_realm = nextRealm;
      }

      if (isLegendary) {
        addToast(`👑 THÁNH TÔN GIÁNG LÂM! Vượt qua 3 đạo Thiên Lôi & tiêu hao ${itemsUsed} ${artifactName}, chứng đạo TRUYỀN THUYẾT: ${label}!`);
      } else {
        addToast(`🔥 ĐỘ KIẾP THÀNH CÔNG! Tiêu hao ${itemsUsed} ${artifactName}, chính thức bước vào ${label}!`);
      }

      return updated;
    });
  };

  const handleBreakthrough = () => {
    const curRealmInfo = getRealmInfo(profile);
    if (curRealmInfo.isMaxRealm) {
      addToast('👑 Bạn đã đạt tới Cảnh Giới Truyền Thuyết Đỉnh Phong (Bậc 10)!');
      return;
    }
    if (profile.tu_vi_exp < profile.tu_vi_max) {
      addToast('Tu vi chưa đầy, chưa thể đột phá!');
      return;
    }

    const req = getBreakthroughRequirement(profile);
    if (req) {
      if (req.owned < req.odds.minRequired) {
        addToast(
          `⚠️ Đột phá lên ${req.artifact.targetRealmName} cần tối thiểu ${req.odds.minRequired} ${req.artifact.icon} [${req.artifact.name}] (hiện có ${req.owned}/${req.odds.minRequired}, tỉ lệ gốc ${req.odds.baseChancePct}% — dùng thêm sẽ tăng tỉ lệ thành công)!`
        );
        return;
      }
      const currentRaw = profile.faction === 'NguThu' ? profile.nguthu_realm : profile.cosu_realm;
      const { label, isLegendary } = computeNextRealm(profile.faction, currentRaw);
      setBreakthroughPrep({
        artifactId: req.artifact.id,
        artifactName: req.artifact.name,
        artifactIcon: req.artifact.icon,
        targetRealmLabel: label,
        isLegendary,
        owned: req.owned,
        fromMajorTier: curRealmInfo.majorTier,
        minRequired: req.odds.minRequired,
        itemsToUse: req.odds.minRequired,
        daoYSpend: 0,
      });
      return;
    }

    // Đột phá Tiểu Cảnh Giới (Sơ -> Trung -> Hậu/Cao -> Đỉnh)
    confetti({ particleCount: 120, spread: 80, origin: { y: 0.4 } });

    setProfile((prev) => {
      const updated = { ...prev };
      const currentRaw = updated.faction === 'NguThu' ? updated.nguthu_realm : updated.cosu_realm;
      const { nextRealm, label } = computeNextRealm(updated.faction, currentRaw);

      updated.tu_vi_exp -= updated.tu_vi_max;
      updated.tu_vi_max = Math.floor(updated.tu_vi_max * 1.28);

      if (updated.faction === 'NguThu') {
        updated.nguthu_realm = nextRealm;
      } else {
        updated.cosu_realm = nextRealm;
      }

      addToast(`⚡ ĐỘT PHÁ TIỂU CẢNH GIỚI! Thăng lên ${label}!`);
      return updated;
    });
  };

  const mergedLeaderboard: LeaderboardEntry[] = (() => {
    const map = new Map<string, LeaderboardEntry>();
    for (const npc of baseLeaderboard) {
      map.set(npc.username.toLowerCase(), npc);
    }
    for (const cloudEntry of cloudLeaderboard) {
      map.set(cloudEntry.username.toLowerCase(), cloudEntry);
    }
    map.set(profile.username.toLowerCase(), {
      rank: 0,
      player_id: profile.id,
      username: profile.username,
      faction: profile.faction,
      realm_name: realmDisplay,
      combat_power: currentCp,
      elo_rating: profile.elo_rating,
      win_loss: [profile.win_count, profile.loss_count] as [number, number],
      streak_days: profile.current_streak_days,
    });
    return Array.from(map.values())
      .sort((a, b) => b.combat_power - a.combat_power)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  })();

  type DockItem = {
    id: Exclude<ModalId, null | 'NhanVat'>;
    label: string;
    icon: React.FC<{ className?: string }>;
    accent: string;
  };

  const leftDockItems: DockItem[] = [
    {
      id: 'TuLuyen',
      label: 'Bế Quan',
      icon: BeQuanIcon,
      accent: 'border-cyan-400/45 text-cyan-200 hover:border-cyan-300 hover:shadow-cyan-500/25',
    },
    {
      id: 'DongHanh',
      label: profile.faction === 'NguThu' ? 'Linh Thú' : 'Cổ Trùng',
      icon: profile.faction === 'NguThu' ? LinhThuIcon : CoTrungIcon,
      accent: 'border-emerald-400/45 text-emerald-200 hover:border-emerald-300 hover:shadow-emerald-500/25',
    },
    {
      id: 'KhoDo',
      label: 'Túi Đồ',
      icon: TuiDoIcon,
      accent: 'border-purple-400/50 text-purple-200 hover:border-purple-300 hover:shadow-purple-500/25',
    },
    {
      id: 'LuyenDo',
      label: 'Luyện Đồ',
      icon: LuyenDoIcon,
      accent: 'border-orange-400/50 text-orange-200 hover:border-orange-300 hover:shadow-orange-500/25',
    },
    {
      id: 'CuaHang',
      label: 'Cửa Hàng',
      icon: CuaHangIcon,
      accent: 'border-amber-400/50 text-amber-200 hover:border-amber-300 hover:shadow-amber-500/25',
    },
  ];

  const rightDockItems: DockItem[] = [
    {
      id: 'CotTruyen',
      label: 'Cốt Truyện',
      icon: CotTruyenIcon,
      accent: 'border-orange-400/50 text-amber-200 hover:border-amber-300 hover:shadow-orange-500/25',
    },
    {
      id: 'Gacha',
      label: 'Tụ Bảo Bồn',
      icon: TuBaoBonIcon,
      accent: 'border-amber-400/55 text-amber-200 hover:border-yellow-300 hover:shadow-amber-500/30',
    },
    {
      id: 'LoiDai',
      label: 'Lôi Đài',
      icon: LoiDaiIcon,
      accent: 'border-rose-400/50 text-rose-200 hover:border-rose-300 hover:shadow-rose-500/25',
    },
    {
      id: 'KyDao',
      label: 'Kỳ Đạo',
      icon: KyDaoIcon,
      accent: 'border-cyan-400/50 text-cyan-200 hover:border-amber-300 hover:shadow-cyan-500/25',
    },
    {
      id: 'BangPhongThan',
      label: 'Phong Thần',
      icon: PhongThanIcon,
      accent: 'border-yellow-400/50 text-yellow-200 hover:border-yellow-300 hover:shadow-yellow-500/30',
    },
  ];

  const getModalTitle = (m: ModalId): string => {
    switch (m) {
      case 'TuLuyen':
        return '🧘 Động Phủ Bế Quan (Pomodoro & Thiên Nhãn AI)';
      case 'NhanVat':
        return '👤 Hồ Sơ Tu Sĩ & Căn Cốt';
      case 'DongHanh':
        return profile.faction === 'NguThu'
          ? '🦁 Linh Thú Động Phủ & Vị Trận'
          : '🦗 Không Khiếu Cổ Trùng & Vị Trận';
      case 'CotTruyen':
        return '📜 Cốt Truyện Đạo Đồ • Tẩy Tủy & Thiên Mệnh';
      case 'Gacha':
        return '🎲 Tụ Bảo Bồn • Triệu Hồi Tiên Duyên';
      case 'LoiDai':
        return '⚔️ Vạn Thú Đài • Luận Đạo Theo Lượt';
      case 'KyDao':
        return '♟️ Thiên Cơ Kỳ Đạo • Luận Cờ Ngộ Đạo Ý';
      case 'BangPhongThan':
        return `🏆 Bảng Phong Thần & Đạo Hữu • ${currentServer}`;
      case 'KhoDo':
        return '🎒 Hành Trang & Túi Trữ Vật';
      case 'LuyenDo':
        return '🔥 Luyện Đan Đường — Luyện Vật Phẩm';
      case 'CuaHang':
        return '🏮 Tiên Bảo Các — Cửa Hàng';
      case 'SuKien':
        return '🎁 Nhiệm Vụ Ngày • Thống Kê Bế Quan • Boss Tâm Ma & Khung Vinh Danh';
      default:
        return '';
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden relative bg-[#050a09] text-slate-100 font-sans select-none antialiased">
      {/* ================================================================= */}
      {/* 1. GIAO DIỆN MẶC ĐỊNH: ĐỘNG PHỦ FULL-SCREEN (PET SANCTUARY HOME)  */}
      {/* ================================================================= */}
      <SanctuaryHome
        profile={profile}
        aiStatus={aiStatus}
        onOpenModal={(m) => setActiveModal(m)}
        onInspectCompanion={(id) => setHomeInspectId(id)}
        addToast={addToast}
      />

      {/* ================================================================= */}
      {/* 2. GÓC TRÊN TRÁI: HUD CHÂN DUNG NHÂN VẬT                          */}
      {/* ================================================================= */}
      <div className="fixed top-4 left-4 z-30 flex items-center gap-3 p-2 pr-4 rounded-2xl bg-[#07110f]/80 border border-amber-500/35 backdrop-blur-xl shadow-2xl">
        <button
          type="button"
          onClick={() => setActiveModal('NhanVat')}
          className="relative group focus:outline-none"
          title="Mở Hồ Sơ Tu Sĩ"
        >
          <div
            className={`w-13 h-13 rounded-full overflow-hidden bg-black transition-transform group-hover:scale-105 ${
              (AVATAR_FRAMES.find((f) => f.id === (profile.avatar_frame || 'default')) || AVATAR_FRAMES[0]).ringClass
            }`}
          >
            <img
              src={charAvatar.src}
              style={charAvatar.filter ? { filter: charAvatar.filter } : undefined}
              alt={profile.username}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <span className="absolute -bottom-1 -right-1 text-[9px] px-1.5 rounded-full bg-amber-500 text-slate-950 font-black border border-amber-200">
            {profile.faction === 'NguThu' ? 'TIÊN' : 'CỔ'}
          </span>
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveModal('NhanVat')}
              className="text-sm font-extrabold tracking-wide gold-text font-xianxia hover:brightness-125 transition max-w-[150px] truncate"
              title={profile.username}
            >
              {profile.username}
            </button>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/75 border border-amber-500/40 text-amber-200 font-semibold max-w-[140px] truncate"
              title={realmDisplay}
            >
              {realmDisplay}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <div className="w-28 h-1.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500"
                style={{ width: `${tuViPercent}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-amber-200/80">
              {profile.tu_vi_exp}/{profile.tu_vi_max}
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 3. GÓC TRÊN PHẢI: TÀI NGUYÊN & PHÁI CỐ ĐỊNH                       */}
      {/* ================================================================= */}
      <div className="fixed top-4 right-4 z-30 flex items-center gap-2 text-xs">
        <div
          className={`px-3 py-1.5 rounded-xl font-semibold border backdrop-blur-xl shadow-lg ${
            profile.faction === 'NguThu'
              ? 'border-cyan-500/40 bg-[#071412]/85 text-cyan-200'
              : 'border-purple-500/40 bg-[#12091a]/85 text-purple-200'
          }`}
        >
          {profile.faction === 'NguThu' ? '✨ Tu Sĩ Tu Tiên' : '🦗 Cổ Sư Luyện Cổ'}
        </div>

        {(() => {
          const stam = computeCurrentStamina(profile, staminaNow);
          return (
            <button
              type="button"
              onClick={() => setActiveModal('TuLuyen')}
              className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-mono font-bold backdrop-blur-xl shadow-lg transition"
              title={`Thể Lực: ${stam.current}/${stam.max} • Tự hồi rất chậm (+1 mỗi 20p${stam.minsToNext > 0 ? `, còn ${stam.minsToNext}p` : ''}). Bấm để Bế Quan Pomodoro hồi +5 ⚡ mỗi 5p!`}
            >
              ⚡ {stam.current}/{stam.max}
            </button>
          );
        })()}

        <div className="px-3 py-1.5 rounded-xl bg-black/70 border border-amber-500/35 text-amber-300 font-mono font-bold backdrop-blur-xl shadow-lg">
          ⚔️ {currentCp.toLocaleString()}
        </div>

        <div
          className={`px-3 py-1.5 rounded-xl bg-black/70 border font-mono font-bold backdrop-blur-xl shadow-lg flex items-center gap-1.5 ${
            profile.faction === 'NguThu'
              ? 'border-cyan-500/40 text-cyan-300'
              : 'border-amber-500/45 text-amber-300'
          }`}
          title={profile.faction === 'NguThu' ? 'Linh Thạch' : 'Nguyên Thạch'}
        >
          <CurrencyIcon faction={profile.faction} className="w-4 h-4 shrink-0" />
          <span>
            {profile.faction === 'NguThu'
              ? profile.inventory.linh_thach
              : profile.inventory.nguyen_thach}
          </span>
        </div>

        <div className="px-2.5 py-1.5 rounded-xl bg-black/70 border border-orange-500/35 text-orange-300 font-mono font-semibold backdrop-blur-xl shadow-lg">
          🔥 {profile.current_streak_days}d
        </div>

        <button
          type="button"
          onClick={() => setActiveModal(activeModal === 'SuKien' ? null : 'SuKien')}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600/85 to-rose-600/85 hover:brightness-110 border border-amber-300/60 text-white font-bold backdrop-blur-xl shadow-lg transition flex items-center gap-1.5"
          title="Mở Điểm Danh 7/28 Ngày, Nhiệm Vụ Ngày, Thống Kê Bế Quan, World Boss & Khung Avatar"
        >
          <span>🎁</span>
          <span>Điểm Danh & Quà</span>
        </button>
      </div>

      {/* ================================================================= */}
      {/* 4. HAI CẠNH TRÁI & PHẢI: THANH ICON NỔI CÂN BẰNG TU TIÊN          */}
      {/* ================================================================= */}
      <aside className="fixed left-3.5 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
        {leftDockItems.map((item) => {
          const Icon = item.icon;
          const isOpen = activeModal === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveModal(isOpen ? null : item.id)}
              className={`group relative flex flex-col items-center justify-center w-[74px] py-2 px-1 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-200 transform hover:scale-105 ${
                isOpen
                  ? 'xianxia-tab-active scale-105 ring-1 ring-amber-300/60'
                  : `bg-gradient-to-b from-[#0b1815]/90 to-[#050c0a]/95 ${item.accent}`
              }`}
            >
              <Icon className="w-9 h-9 mb-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5" />
              <span className="text-[10px] font-extrabold tracking-tight leading-none whitespace-nowrap drop-shadow">
                {item.label}
              </span>
            </button>
          );
        })}
      </aside>

      <aside className="fixed right-3.5 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
        {rightDockItems.map((item) => {
          const Icon = item.icon;
          const isOpen = activeModal === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveModal(isOpen ? null : item.id)}
              className={`group relative flex flex-col items-center justify-center w-[74px] py-2 px-1 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-200 transform hover:scale-105 ${
                isOpen
                  ? 'xianxia-tab-active scale-105 ring-1 ring-amber-300/60'
                  : `bg-gradient-to-b from-[#0b1815]/90 to-[#050c0a]/95 ${item.accent}`
              }`}
            >
              <Icon className="w-9 h-9 mb-0.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)] transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5" />
              <span className="text-[10px] font-extrabold tracking-tight leading-none whitespace-nowrap drop-shadow">
                {item.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* ================================================================= */}
      {/* 5. THANH THÔNG BÁO DƯỚI ĐÁY (TOAST SCROLL BAR)                    */}
      {/* ================================================================= */}
      <footer className="fixed bottom-0 inset-x-0 z-[60] pointer-events-none border-t border-amber-500/20 bg-[#050b0a]/90 backdrop-blur-md px-5 py-2 text-xs text-slate-300 flex items-center justify-between">
        <span className="truncate max-w-2xl text-amber-100/90 font-medium">
          {toast ? `📜 ${toast}` : 'Đạo tâm thanh tịnh, nhất tâm cầu đạo.'}
        </span>
        <span className="text-[11px] text-amber-300/75 font-mono">
          {currentServer} • {cloudSyncStatus === 'syncing' ? 'Đang lưu...' : 'Đã lưu'} • Bế quan:{' '}
          {profile.total_focus_minutes} phút
        </span>
      </footer>

      {/* ================================================================= */}
      {/* 6. POPUP BẾ QUAN (LUÔN MOUNT ĐỂ POMODORO & CAMERA CHẠY NỀN MƯỢT)  */}
      {/* ================================================================= */}
      <div
        className={
          activeModal === 'TuLuyen'
            ? 'fixed inset-0 z-40 flex items-center justify-center p-6 bg-black/65 backdrop-blur-sm'
            : 'hidden'
        }
      >
        <div className="xianxia-panel rounded-2xl w-full max-w-5xl max-h-[84vh] flex flex-col overflow-hidden shadow-2xl">
          <div className="px-5 py-3.5 border-b border-amber-500/25 flex items-center justify-between bg-black/40">
            <h2 className="text-sm font-extrabold text-amber-200 font-xianxia">
              {getModalTitle('TuLuyen')}
            </h2>
            <button
              onClick={() => setActiveModal(null)}
              className="px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1 transition"
            >
              <X className="w-3.5 h-3.5" /> Về Động Phủ (Chạy Nền)
            </button>
          </div>
          <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            <div className="md:col-span-2">
              <PomodoroTimer
                profile={profile}
                setProfile={setProfile}
                aiStatus={aiStatus}
                cameraReady={cameraReady}
                addToast={addToast}
                onBreakthrough={handleBreakthrough}
                onOpenChess={() => setActiveModal('KyDao')}
              />
            </div>
            <div className="md:col-span-1">
              <CameraFeed
                status={aiStatus}
                onStatusChange={setAiStatus}
                onCameraReadyChange={setCameraReady}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 7. CÁC POPUP NGỌC GIẢN KHÁC (HỒ SƠ, PET, GACHA, LÔI ĐÀI, RANK...) */}
      {/* ================================================================= */}
      {activeModal && activeModal !== 'TuLuyen' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-black/65 backdrop-blur-sm"
          onClick={() => setActiveModal(null)}
        >
          <div
            className={`xianxia-panel rounded-2xl w-full ${
              activeModal === 'DongHanh' || activeModal === 'Gacha' ? 'max-w-6xl' : 'max-w-5xl'
            } max-h-[84vh] flex flex-col overflow-hidden shadow-2xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-amber-500/25 flex items-center justify-between bg-black/40">
              <h2 className="text-sm font-extrabold text-amber-200 font-xianxia">
                {getModalTitle(activeModal)}
              </h2>
              <button
                onClick={() => setActiveModal(null)}
                className="px-3 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1 transition"
              >
                <X className="w-3.5 h-3.5" /> Về Động Phủ
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {activeModal === 'NhanVat' && (
                <CharacterProfileView
                  profile={profile}
                  setProfile={setProfile}
                  realmDisplay={realmDisplay}
                  combatPower={currentCp}
                  addToast={addToast}
                  currentServer={currentServer}
                  onSwitchServer={() => {
                    setHasEnteredGame(false);
                    setActiveModal(null);
                  }}
                  onLogout={handleLogout}
                />
              )}
              {activeModal === 'DongHanh' && (
                <CompanionView
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'CotTruyen' && (
                <StoryView
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'Gacha' && (
                <GachaView
                  profile={profile}
                  setProfile={setProfile}
                  pity={account.gachaPity}
                  setPity={setPity}
                  addToast={addToast}
                />
              )}
              {activeModal === 'LoiDai' && (
                <PvPArena
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'BangPhongThan' && (
                <LeaderboardView
                  entries={mergedLeaderboard}
                  currentUsername={profile.username}
                  currentServer={currentServer}
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'KhoDo' && (
                <InventoryView
                  mode="inventory"
                  inventory={profile.inventory}
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'LuyenDo' && (
                <InventoryView
                  mode="craft"
                  inventory={profile.inventory}
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'CuaHang' && (
                <InventoryView
                  mode="shop"
                  inventory={profile.inventory}
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'SuKien' && (
                <SanctuaryHubView
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
              {activeModal === 'KyDao' && (
                <XiangqiView
                  profile={profile}
                  setProfile={setProfile}
                  addToast={addToast}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Popup Chi Tiết + Cho Ăn + Tiến Hóa khi nhấn trực tiếp vào Cổ/Linh Thú ở Màn Hình Chính */}
      {homeInspectId && activeModal !== 'DongHanh' && (
        <CompanionView
          profile={profile}
          setProfile={setProfile}
          addToast={addToast}
          inspectOnlyId={homeInspectId}
          onCloseInspectOnly={() => setHomeInspectId(null)}
        />
      )}
      {breakthroughPrep && (() => {
        const daoYBonusPct =
          breakthroughPrep.daoYSpend === 60
            ? 15
            : breakthroughPrep.daoYSpend === 40
            ? 10
            : breakthroughPrep.daoYSpend === 20
            ? 5
            : 0;
        const rawChancePct = computeBreakthroughSuccessChance(
          breakthroughPrep.fromMajorTier,
          breakthroughPrep.itemsToUse
        );
        const chancePct = Math.min(100, Math.round((rawChancePct + daoYBonusPct) * 10) / 10);
        const ownedDaoY = profile.dao_y_points || 0;
        return (
          <div className="fixed inset-0 z-[115] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="xianxia-panel rounded-2xl w-full max-w-md p-6 space-y-4 border border-amber-400/60 shadow-2xl">
              <div className="text-center space-y-1">
                <span className="inline-block text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full bg-amber-950/90 border border-amber-400/50 text-amber-300">
                  Chuẩn Bị Độ Kiếp Đại Cảnh Giới
                </span>
                <h3 className="text-lg font-black text-amber-100 font-xianxia">
                  ⚡ Phá Cảnh lên {breakthroughPrep.targetRealmLabel}
                </h3>
                <p className="text-xs text-slate-300">
                  {breakthroughPrep.artifactIcon} Dùng thêm <strong>{breakthroughPrep.artifactName}</strong> để tăng tỉ lệ thành công vượt Thiên Kiếp!
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-black/55 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Hiện có trong túi:</span>
                  <span className="font-mono font-bold text-cyan-300">{breakthroughPrep.owned} cái (Tối thiểu {breakthroughPrep.minRequired})</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-300">Số lượng sử dụng:</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setBreakthroughPrep((p) =>
                          p ? { ...p, itemsToUse: Math.max(p.minRequired, p.itemsToUse - 1) } : null
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black text-xs"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-mono font-black text-sm text-amber-300">
                      {breakthroughPrep.itemsToUse}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setBreakthroughPrep((p) =>
                          p ? { ...p, itemsToUse: Math.min(p.owned, p.itemsToUse + 1) } : null
                        )
                      }
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-black text-xs"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setBreakthroughPrep((p) => (p ? { ...p, itemsToUse: p.owned } : null))
                      }
                      className="px-2 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/45 text-[10px] font-bold text-amber-200"
                    >
                      Tối Đa
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-cyan-200 font-bold">✨ Trợ Lực Đạo Ý (Từ Kỳ Đạo):</span>
                    <span className="text-[11px] font-mono text-amber-300">Hiện có: {ownedDaoY} Đạo Ý</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {([
                      { spend: 0 as const, label: '0', bonus: '+0%' },
                      { spend: 20 as const, label: '20 ✨', bonus: '+5%' },
                      { spend: 40 as const, label: '40 ✨', bonus: '+10%' },
                      { spend: 60 as const, label: '60 ✨', bonus: '+15%' },
                    ]).map((opt) => {
                      const active = (breakthroughPrep.daoYSpend || 0) === opt.spend;
                      const disabled = opt.spend > ownedDaoY;
                      return (
                        <button
                          key={opt.spend}
                          type="button"
                          disabled={disabled}
                          onClick={() =>
                            setBreakthroughPrep((p) => (p ? { ...p, daoYSpend: opt.spend } : null))
                          }
                          className={`py-1.5 px-1 rounded-lg border text-[10px] font-bold transition ${
                            active
                              ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                              : disabled
                              ? 'border-slate-800 bg-slate-950/50 text-slate-600 cursor-not-allowed'
                              : 'border-slate-700 bg-black/50 text-slate-300 hover:border-cyan-400/50'
                          }`}
                        >
                          <div>{opt.label}</div>
                          <div className="text-emerald-300">{opt.bonus}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="text-slate-200">Tỉ Lệ Thành Công:</span>
                    <span
                      className={
                        chancePct >= 75
                          ? 'text-emerald-300'
                          : chancePct >= 40
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }
                    >
                      {chancePct}%{daoYBonusPct > 0 ? ` (+${daoYBonusPct}% Đạo Ý)` : ''}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        chancePct >= 75
                          ? 'bg-emerald-400'
                          : chancePct >= 40
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${chancePct}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-rose-300/90 leading-snug bg-rose-950/35 border border-rose-500/35 rounded-lg p-2">
                  ⚠️ Nếu thất bại: chỉ tiêu hao <strong>50% số vật phẩm</strong> đã đặt vào (giữ lại một nửa!) và mất <strong>20% Tu Vi</strong> thanh hiện tại (không bị tụt cảnh giới).
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBreakthroughPrep(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const prep = breakthroughPrep;
                    const spendDaoY = prep.daoYSpend || 0;
                    if (spendDaoY > 0) {
                      setProfile((prev) => ({
                        ...prev,
                        dao_y_points: Math.max(0, (prev.dao_y_points || 0) - spendDaoY),
                      }));
                    }
                    const rollSuccess = Math.random() * 100 < chancePct;
                    setBreakthroughPrep(null);
                    setPendingTribulation({
                      artifactId: prep.artifactId,
                      artifactName: prep.artifactName,
                      artifactIcon: prep.artifactIcon,
                      targetRealmLabel: prep.targetRealmLabel,
                      isLegendary: prep.isLegendary,
                      itemsUsed: prep.itemsToUse,
                      succeeded: rollSuccess,
                      chancePct,
                    });
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-lg"
                >
                  ⚡ Bắt Đầu Độ Kiếp ({chancePct}%)
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {pendingTribulation && (
        <TribulationOverlay
          targetRealmLabel={pendingTribulation.targetRealmLabel}
          artifactName={pendingTribulation.artifactName}
          artifactIcon={pendingTribulation.artifactIcon}
          isLegendary={pendingTribulation.isLegendary}
          succeeded={pendingTribulation.succeeded}
          successChancePct={pendingTribulation.chancePct}
          onComplete={() =>
            finalizeMajorBreakthrough(
              pendingTribulation.artifactId,
              pendingTribulation.artifactName,
              pendingTribulation.itemsUsed,
              pendingTribulation.succeeded
            )
          }
        />
      )}

      {/* BẮT BUỘC ĐẶT LẠI ĐẠO HIỆU NẾU TÊN CŨ QUÁ DÀI HOẶC KHÔNG ĐÚNG QUY ĐỊNH */}
      {needsForcedRename && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="xianxia-panel rounded-2xl w-full max-w-md p-6 space-y-4 border border-amber-400/60 shadow-2xl">
            <div className="text-center space-y-1.5">
              <span className="inline-block text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300">
                Quy Định Đạo Hiệu Mới
              </span>
              <h2 className="text-lg font-black text-amber-200 font-xianxia">
                ✨ Đặt Lại Đạo Hiệu Nhân Vật
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Tên hiện tại <strong className="text-rose-300">"{profile.username}"</strong>{' '}
                {nameValidation.error?.toLowerCase() || 'không đúng quy định'}. Vui lòng đặt lại Đạo Hiệu ngắn gọn (<strong>3–{MAX_CHARACTER_NAME_LEN} ký tự</strong>, không chứa ngoặc hay ký tự đặc biệt) để hiển thị đẹp trên HUD &amp; Bảng Phong Thần.
              </p>
              <p className="text-[11px] text-emerald-300">
                ✅ Toàn bộ Tu Vi, Linh Thú/Cổ Trùng &amp; Vật Phẩm được giữ nguyên 100%!
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-amber-200 font-bold">
                <span>Đạo Hiệu Mới</span>
                <span className="font-mono text-slate-400">
                  {renameInput.trim().length}/{MAX_CHARACTER_NAME_LEN}
                </span>
              </div>
              <input
                type="text"
                maxLength={MAX_CHARACTER_NAME_LEN}
                value={renameInput}
                onChange={(e) => {
                  setRenameInput(e.target.value);
                  setRenameError(null);
                }}
                placeholder="VD: Minh Triết, Hàn Lập, Cổ Tôn..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-slate-700 focus:border-amber-400 text-sm text-white font-bold outline-none transition"
                autoFocus
              />
              {renameError && (
                <p className="text-[11px] text-rose-400 font-semibold">⚠️ {renameError}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const check = validateCharacterName(renameInput);
                if (!check.valid) {
                  setRenameError(check.error || 'Đạo hiệu không hợp lệ!');
                  return;
                }
                setProfile((prev) => ({ ...prev, username: check.cleaned }));
                setRenameInput('');
                setRenameError(null);
                addToast(`✨ Đã cập nhật Đạo Hiệu nhân vật thành [${check.cleaned}]!`);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 transition"
            >
              ✅ Xác Nhận Đạo Hiệu Mới
            </button>
          </div>
        </div>
      )}

      {/* THÔNG BÁO CẬP NHẬT TOÀN SERVER — PHIÊN BẢN v1.0.4 (1 LẦN DUY NHẤT) */}
      {!needsForcedRename && showPatchNotes && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="xianxia-panel rounded-2xl w-full max-w-lg p-6 space-y-4 border border-amber-400/60 shadow-2xl">
            <div className="text-center space-y-1.5 border-b border-amber-500/25 pb-3">
              <span className="inline-block text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full badge-ur-crimson">
                Thông Báo Toàn Server • v1.0.4
              </span>
              <h2 className="text-lg font-black text-amber-200 font-xianxia">
                📢 CẬP NHẬT PHIÊN BẢN v1.0.4
              </h2>
              <p className="text-xs text-slate-300">
                Ra mắt 4 Class Tu Tiên, Đội Hình 4 + 1 Ngũ Giác Trận, Nghịch Chuyển Thời Không &amp; 3 Cảnh Động Phủ mới!
              </p>
            </div>

            <ul className="space-y-2 text-xs text-slate-200 leading-relaxed max-h-[55vh] overflow-y-auto pr-1">
              <li className="flex items-start gap-2">
                <span className="text-amber-300 shrink-0">⚔️</span>
                <span>
                  <strong>4 Class Tu Tiên &amp; Đội Hình 4 + 1 Phụ Trận:</strong> <strong>🛡️ Huyền Giáp</strong> (Đỡ Đòn), <strong>⚔️ Phá Quân</strong> (Đấu Sĩ), <strong>🏹 Linh Xạ</strong> (Viễn Kích) và <strong>✨ Linh Y</strong> (Hỗ Trợ) kèm hiệu ứng đạn đạo/linh phù đánh xa, AI đề xuất Tiền Tuyến &amp; Ngũ Giác Trận.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-300 shrink-0">⏳</span>
                <span>
                  <strong>Nghịch Chuyển Thời Không (Late Game):</strong> Đạt <strong>6–10 Chuyển / Luyện Hư–Tiên Đế</strong> hoặc xong <strong>Cốt Truyện 10/10</strong> có thể dùng <em>Quang Âm Nghịch Chuyển Lệnh</em> mang theo 1 Cổ/Thú UR/SSR/SR quay lại từ đầu &amp; chọn lại phái (<strong>Xuân Thu Thiền</strong> sang Tu Tiên hóa thân <strong>Thời Quang Linh Thú</strong>).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-300 shrink-0">🖼️</span>
                <span>
                  <strong>Nâng Cấp UI &amp; Trải Nghiệm:</strong> Cửa sổ chi tiết 2 cột kèm Cốt Truyện, 5 phong cảnh Động Phủ Trang Chủ, Bế Quan nhận EXP cho toàn đội + Phụ Trợ, giới hạn 5 lượt AI Tự Đánh/ngày (+2 lượt mỗi phiên 25p học) &amp; mua Vé Triệu Hồi.
                </span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.setItem('dao_tam_seen_patch_1_0_4', '1');
                } catch {
                  // ignore
                }
                setShowPatchNotes(false);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/25 transition"
            >
              ✨ Đã Rõ • Vào Tu Luyện!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
