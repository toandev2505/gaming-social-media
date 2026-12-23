"use client";

import Link from "next/link";
import {
  Lock,
  CheckCircle2,
  Plus,
  X,
  Upload,
  ArrowUpRight,
  Radio,
  Gift,
  ShoppingBag,
  ShieldCheck,
  Link2,
} from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import {
  SettingsTab,
  useProfileSettingsViewModel,
} from "@/modules/profile/viewmodels/useProfileSettingsViewModel";

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
        checked ? "bg-[#c7f44a]" : "bg-[#2a2e29]"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full transition duration-200 ${
          checked ? "translate-x-5 bg-[#111311]" : "translate-x-0 bg-[#8d9689]"
        }`}
      />
    </button>
  );
}

export function ProfileSettingsView() {
  const vm = useProfileSettingsViewModel();

  if (vm.loading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
        <Header />
        <div className="flex-1 flex">
          <Sidebar />
          <main className="flex-1 p-6 lg:p-8">
            <div className="mx-auto max-w-6xl animate-pulse space-y-6">
              <div className="h-10 w-64 rounded-lg bg-[#161916]" />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-[620px] rounded-2xl bg-[#161916] lg:col-span-8" />
                <div className="h-[620px] rounded-2xl bg-[#161916] lg:col-span-4" />
              </div>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  const username = vm.sessionUser?.username || "user";
  const role = vm.sessionUser?.role?.toUpperCase() || "VIEWER";
  const isCreator = role === "CREATOR" || role === "ADMIN";

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">
            {/* Tiêu đề trang */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white">
                  Cài đặt hồ sơ
                </h1>
                <p className="mt-1 text-sm text-[#8d9689]">
                  Danh tính, quyền riêng tư và hành trình của bạn trên LeeMed.
                </p>
              </div>
              <span className="rounded-md border border-[#262b25] bg-[#171a17] px-3 py-1 text-xs font-semibold tracking-wider text-[#9ba397] uppercase">
                TÀI KHOẢN {role}
              </span>
            </div>

            {/* Thanh tab */}
            <div className="mt-6 flex items-center gap-6 border-b border-[#1f231e]">
              {(
                [
                  { id: "general", label: "Thông tin chung" },
                  { id: "security", label: "Bảo mật" },
                  { id: "bank", label: "Tài khoản ngân hàng" },
                ] as { id: SettingsTab; label: string }[]
              ).map((tab) => {
                const active = vm.activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => vm.setActiveTab(tab.id)}
                    className={`border-b-2 pb-3 text-sm font-medium transition cursor-pointer ${
                      active
                        ? "border-[#c7f44a] text-[#c7f44a]"
                        : "border-transparent text-[#8d9689] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Thông báo */}
            {vm.errorMessage && (
              <div className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {vm.errorMessage}
              </div>
            )}
            {vm.successMessage && (
              <div className="mt-5 rounded-xl border border-[#c7f44a]/30 bg-[#c7f44a]/10 px-4 py-3 text-sm text-[#c7f44a]">
                {vm.successMessage}
              </div>
            )}

            {/* Bố cục chính 2 cột */}
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Cột trái (8 cột) */}
              <div className="space-y-6 lg:col-span-8">
                {vm.activeTab === "general" && (
                  <>
                    <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-white">
                          Hồ sơ của bạn
                        </h2>
                        <Link
                          href={`/profile/@${username}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#c7f44a] hover:underline"
                        >
                          Xem trang cá nhân{" "}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>

                      {/* Ảnh đại diện */}
                      <div className="mt-5 flex flex-wrap items-center gap-4">
                        <img
                          src={
                            vm.avatarUrl ||
                            `https://api.dicebear.com/9.x/avataaars/svg?seed=${username}`
                          }
                          alt="Ảnh đại diện"
                          className="h-16 w-16 rounded-full border border-[#2b312a] bg-[#1d211c] object-cover"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                const nextUrl = window.prompt(
                                  "Nhập URL ảnh đại diện (tối đa 500 ký tự):",
                                  vm.avatarUrl
                                );
                                if (nextUrl !== null) vm.setAvatarUrl(nextUrl);
                              }}
                              className="inline-flex items-center gap-2 rounded-lg border border-[#2b312a] bg-[#1c201b] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#242923] cursor-pointer"
                            >
                              <Upload className="h-3.5 w-3.5" /> Đổi ảnh
                            </button>
                            <button
                              type="button"
                              onClick={() => vm.setAvatarUrl("")}
                              className="rounded-lg border border-[#2b312a] bg-[#1c201b] px-3.5 py-2 text-xs font-medium text-[#b5bdb2] hover:bg-[#242923] cursor-pointer"
                            >
                              Xóa ảnh
                            </button>
                          </div>
                          <p className="mt-2 text-xs text-[#6f776c]">
                            JPG, PNG hoặc GIF · Tối đa 5 MB · Khuyên dùng 400 ×
                            400 px
                          </p>
                        </div>
                      </div>

                      {/* Tên hiển thị & Tên đăng nhập */}
                      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Tên hiển thị
                          </label>
                          <input
                            type="text"
                            maxLength={100}
                            value={vm.displayName}
                            onChange={(e) => vm.setDisplayName(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-[#242923] bg-[#0f110f] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c7f44a]"
                          />
                          <p className="mt-1.5 text-xs text-[#6f776c]">
                            Tên cộng đồng sẽ nhìn thấy trên hồ sơ của bạn.
                          </p>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Tên người dùng
                          </label>
                          <div className="mt-1.5 flex items-center justify-between rounded-xl border border-[#242923] bg-[#0f110f] px-3.5 py-2.5 text-sm text-[#c6cdc3]">
                            <span>{username}</span>
                            <Lock className="h-4 w-4 shrink-0 text-[#6f776c]" />
                          </div>
                          <p className="mt-1.5 text-xs text-[#6f776c]">
                            leemed.com/@{username} · Định danh tài khoản
                          </p>
                        </div>
                      </div>

                      {/* Email & Số điện thoại */}
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Địa chỉ email
                          </label>
                          <div className="mt-1.5 flex items-center justify-between rounded-xl border border-[#242923] bg-[#0f110f] px-3.5 py-2.5 text-sm text-[#c6cdc3]">
                            <span className="truncate">
                              {vm.sessionUser?.email || "—"}
                            </span>
                            <Lock className="h-4 w-4 shrink-0 text-[#6f776c]" />
                          </div>
                          <p className="mt-1.5 flex items-center gap-1 text-xs text-[#6f776c]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#c7f44a]" />
                            Đã xác minh · Chỉ hiển thị với bạn
                          </p>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Số điện thoại
                          </label>
                          <div className="mt-1.5 flex items-center justify-between rounded-xl border border-[#242923] bg-[#0f110f] px-3.5 py-2.5 text-sm text-[#c6cdc3]">
                            <span>
                              {vm.sessionUser?.phone || "Chưa liên kết"}
                            </span>
                            <Lock className="h-4 w-4 shrink-0 text-[#6f776c]" />
                          </div>
                          <p className="mt-1.5 text-xs text-[#6f776c]">
                            Đã xác minh · Dùng để khôi phục tài khoản
                          </p>
                        </div>
                      </div>

                      {/* Tiểu sử */}
                      <div className="mt-4">
                        <label className="block text-xs font-medium text-[#9ba397]">
                          Giới thiệu
                        </label>
                        <textarea
                          rows={3}
                          maxLength={500}
                          value={vm.bio}
                          onChange={(e) => vm.setBio(e.target.value)}
                          placeholder="Giới thiệu ngắn gọn về bạn..."
                          className="mt-1.5 w-full rounded-xl border border-[#242923] bg-[#0f110f] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#c7f44a]"
                        />
                        <p className="mt-1 text-xs text-[#6f776c]">
                          Chia sẻ đôi nét về bạn · {vm.bio.length} / 500 ký tự
                        </p>
                      </div>

                      {/* Liên kết mạng xã hội */}
                      <div className="mt-4">
                        <label className="block text-xs font-medium text-[#9ba397]">
                          Liên kết mạng xã hội
                        </label>
                        <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-[#242923] bg-[#0f110f] px-3.5 py-2.5 focus-within:border-[#c7f44a]">
                          <Link2 className="h-4 w-4 shrink-0 text-[#6f776c]" />
                          <input
                            type="text"
                            value={vm.socialLinks}
                            onChange={(e) => vm.setSocialLinks(e.target.value)}
                            placeholder="https://youtube.com/@leechienthan, https://discord.gg/..."
                            className="w-full bg-transparent text-sm text-white outline-none"
                          />
                        </div>
                      </div>

                      {/* Quốc gia / Ngôn ngữ / Múi giờ */}
                      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Quốc gia / khu vực
                          </label>
                          <select
                            value={vm.country}
                            onChange={(e) => vm.setCountry(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-[#242923] bg-[#0f110f] px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7f44a]"
                          >
                            <option value="Vietnam">Việt Nam</option>
                            <option value="Singapore">Singapore</option>
                            <option value="United States">Hoa Kỳ</option>
                            <option value="Japan">Nhật Bản</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Ngôn ngữ
                          </label>
                          <select
                            value={vm.language}
                            onChange={(e) => vm.setLanguage(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-[#242923] bg-[#0f110f] px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7f44a]"
                          >
                            <option value="Vietnamese">Tiếng Việt</option>
                            <option value="English">Tiếng Anh</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#9ba397]">
                            Múi giờ
                          </label>
                          <select
                            value={vm.timezone}
                            onChange={(e) => vm.setTimezone(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-[#242923] bg-[#0f110f] px-3 py-2.5 text-sm text-white outline-none focus:border-[#c7f44a]"
                          >
                            <option value="UTC +07:00">UTC +07:00</option>
                            <option value="UTC +08:00">UTC +08:00</option>
                            <option value="UTC +00:00">UTC +00:00</option>
                          </select>
                        </div>
                      </div>

                      {/* Tựa game yêu thích */}
                      <div className="mt-5">
                        <label className="block text-xs font-medium text-[#9ba397]">
                          Tựa game yêu thích
                        </label>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {vm.favoriteGames.map((game, index) => (
                            <span
                              key={
                                game.id != null
                                  ? `${game.id}-${index}`
                                  : `fav-${game.name}-${index}`
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3a4a24] bg-[#1e2616] px-2.5 py-1 text-xs font-medium text-[#c7f44a]"
                            >
                              {game.name}
                              {game.id != null && (
                                <button
                                  type="button"
                                  onClick={() => vm.handleRemoveGame(game.id)}
                                  className="hover:text-white cursor-pointer"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </span>
                          ))}

                          {vm.selectingGame ? (
                            <select
                              defaultValue=""
                              onChange={(e) => {
                                const id = Number(e.target.value);
                                if (id) vm.handleAddGameById(id);
                              }}
                              onBlur={() => vm.setSelectingGame(false)}
                              autoFocus
                              className="rounded-lg border border-[#c7f44a] bg-[#0f110f] px-2.5 py-1 text-xs text-white outline-none"
                            >
                              <option value="" disabled>
                                {vm.unselectedGames.length > 0
                                  ? "Chọn danh mục game..."
                                  : "Đã chọn hết game"}
                              </option>
                              {vm.unselectedGames.map((g, index) => (
                                <option
                                  key={
                                    g.id != null
                                      ? `${g.id}-${index}`
                                      : `opt-${g.name}-${index}`
                                  }
                                  value={g.id ?? ""}
                                >
                                  {g.name}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <button
                              type="button"
                              onClick={() => vm.setSelectingGame(true)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b312a] bg-[#1b1f1a] px-3 py-1.5 text-xs font-medium text-[#c6cdc3] hover:bg-[#242923] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" /> Thêm game
                            </button>
                          )}
                        </div>
                      </div>
                    </section>

                    {/* Quyền riêng tư & tùy chọn */}
                    <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                      <h2 className="text-lg font-semibold text-white">
                        Quyền riêng tư & tùy chọn
                      </h2>

                      <div className="mt-5 divide-y divide-[#1f241e]">
                        <div className="flex items-center justify-between gap-4 pb-4">
                          <div>
                            <p className="text-sm font-medium text-white">
                              Hiển thị danh sách đang theo dõi
                            </p>
                            <p className="text-xs text-[#7c8479]">
                              Cho phép người chơi khác xem các nhà sáng tạo bạn
                              đang theo dõi.
                            </p>
                          </div>
                          <ToggleSwitch
                            checked={vm.showFollowingList}
                            onChange={vm.setShowFollowingList}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4 py-4">
                          <div>
                            <p className="text-sm font-medium text-white">
                              Gửi email về nhà sáng tạo tôi theo dõi
                            </p>
                            <p className="text-xs text-[#7c8479]">
                              Nhắc lịch phát trực tiếp và thông báo cộng đồng.
                            </p>
                          </div>
                          <ToggleSwitch
                            checked={vm.emailCreatorUpdates}
                            onChange={vm.setEmailCreatorUpdates}
                          />
                        </div>

                        <div className="flex items-center justify-between gap-4 pt-4">
                          <div>
                            <p className="text-sm font-medium text-white">
                              Hiển thị trạng thái trực tuyến
                            </p>
                            <p className="text-xs text-[#7c8479]">
                              Cho bạn bè biết khi bạn đang hoạt động trên hệ
                              thống.
                            </p>
                          </div>
                          <ToggleSwitch
                            checked={vm.showOnlineStatus}
                            onChange={vm.setShowOnlineStatus}
                          />
                        </div>
                      </div>
                    </section>

                    {/* Thanh nút lưu */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                      <p className="text-xs text-[#6f776c]">
                        Thông tin riêng tư không bao giờ hiển thị trên trang cá
                        nhân công khai.
                      </p>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={vm.handleCancel}
                          disabled={vm.saving}
                          className="rounded-xl border border-[#2b312a] bg-[#1a1e19] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#232822] disabled:opacity-50 cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={vm.handleSave}
                          disabled={vm.saving}
                          className="rounded-xl bg-[#c7f44a] px-5 py-2.5 text-xs font-bold text-[#101210] hover:bg-[#d4fa66] disabled:opacity-50 cursor-pointer"
                        >
                          {vm.saving ? "Đang lưu..." : "Lưu thay đổi"}
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {vm.activeTab === "security" && (
                  <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                    <h2 className="text-lg font-semibold text-white">
                      Bảo mật & Đăng nhập
                    </h2>
                    <p className="mt-1 text-sm text-[#8d9689]">
                      Quản lý mật khẩu, xác thực 2 bước (2FA) và các phiên đăng
                      nhập.
                    </p>
                  </section>
                )}

                {vm.activeTab === "bank" && (
                  <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                    <h2 className="text-lg font-semibold text-white">
                      Tài khoản ngân hàng & Thanh toán
                    </h2>
                    <p className="mt-1 text-sm text-[#8d9689]">
                      Tài khoản ngân hàng nhận doanh thu donate và tiếp thị liên
                      kết của Creator.
                    </p>
                  </section>
                )}
              </div>

              {/* Cột phải (4 cột) */}
              <aside className="space-y-6 lg:col-span-4">
                <div className="rounded-2xl border border-[#2e3a1f] bg-gradient-to-b from-[#1a2214] to-[#141714] p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#253118] text-[#c7f44a]">
                      <Radio className="h-5 w-5" />
                    </div>
                    <span className="rounded-md border border-[#3a4a24] bg-[#202916] px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#c7f44a] uppercase">
                      {isCreator ? "CREATOR ĐANG HOẠT ĐỘNG" : "HÀNH TRÌNH MỚI"}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-white">
                    {isCreator
                      ? "Đã mở khóa Creator Studio"
                      : "Trở thành Nhà sáng tạo nội dung"}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9ba397]">
                    Tựa game của bạn, câu chuyện của bạn, cộng đồng của bạn. Biến
                    đam mê thành nội dung đáng chia sẻ.
                  </p>

                  <ul className="mt-4 space-y-2.5 text-xs text-[#d6ddd2]">
                    <li className="flex items-center gap-2.5">
                      <Radio className="h-4 w-4 text-[#c7f44a]" />
                      Phát trực tiếp và xây dựng kênh riêng
                    </li>
                    <li className="flex items-center gap-2.5">
                      <Gift className="h-4 w-4 text-[#c7f44a]" />
                      Nhận quà tặng và thu nhập từ buổi phát
                    </li>
                    <li className="flex items-center gap-2.5">
                      <ShoppingBag className="h-4 w-4 text-[#c7f44a]" />
                      Gợi ý thiết bị qua sản phẩm liên kết
                    </li>
                  </ul>

                  {!isCreator && (
                    <>
                      <p className="mt-5 text-[11px] leading-relaxed text-[#7c8479]">
                        Trước khi đăng ký: đủ 18 tuổi, xác minh danh tính và đồng
                        ý với Quy tắc dành cho Creator.
                      </p>
                      <Link
                        href="/creator-applications"
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c7f44a] px-4 py-2.5 text-xs font-bold text-[#101210] hover:bg-[#d4fa66]"
                      >
                        <ArrowUpRight className="h-4 w-4" /> Đăng ký làm Creator
                      </Link>
                      <p className="mt-2.5 text-[11px] text-[#6f776c]">
                        Tiếp theo: thông tin Creator → xác minh danh tính → xét
                        duyệt. Thường mất 2–3 ngày làm việc.
                      </p>
                    </>
                  )}
                </div>

                <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                  <h3 className="text-base font-semibold text-white">
                    Tổng quan tài khoản
                  </h3>
                  <dl className="mt-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <dt className="text-[#7c8479]">Loại tài khoản</dt>
                      <dd className="font-semibold text-white">{role}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#7c8479]">ID tài khoản</dt>
                      <dd className="font-semibold text-white">
                        #{vm.profile?.accountId ?? "—"}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#7c8479]">Trạng thái email</dt>
                      <dd className="font-semibold text-[#c7f44a]">
                        Đã xác minh
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#7c8479]">Tình trạng tài khoản</dt>
                      <dd className="font-semibold text-[#c7f44a]">
                        {vm.sessionUser?.status === "ACTIVE"
                          ? "Bình thường"
                          : vm.sessionUser?.status || "Bình thường"}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">
                      Bảo mật
                    </h3>
                    <button
                      type="button"
                      onClick={() => vm.setActiveTab("security")}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#c7f44a] hover:underline cursor-pointer"
                    >
                      Quản lý <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3.5 flex items-center gap-2 text-xs font-medium text-white">
                    <ShieldCheck className="h-4 w-4 text-[#c7f44a]" />
                    <span>Xác thực hai yếu tố đang bật</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#7c8479]">
                    Email và số điện thoại khôi phục đã được xác minh.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">
                      Tài khoản ngân hàng
                    </h3>
                    <button
                      type="button"
                      onClick={() => vm.setActiveTab("bank")}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#c7f44a] hover:underline cursor-pointer"
                    >
                      Quản lý <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-3 text-xs font-semibold text-white">
                    Chưa liên kết ngân hàng nhận tiền
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#7c8479]">
                    Lưu trữ an toàn cho các đợt thanh toán sau. Cần được duyệt
                    Creator để nhận doanh thu.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}