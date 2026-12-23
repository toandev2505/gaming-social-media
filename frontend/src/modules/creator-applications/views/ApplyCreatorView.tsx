"use client";

import React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Radio,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import { useApplyCreatorViewModel } from "../viewmodels/useApplyCreatorViewModel";
import { ApplicationStatus } from "../models/creator-application.types";

function parsePortfolioLinks(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function StatusBanner({
  status,
  rejectionReason,
  reviewedAt,
}: {
  status: ApplicationStatus;
  rejectionReason?: string | null;
  reviewedAt?: string | null;
}) {
  if (status === "PENDING") {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 flex items-start gap-3.5">
        <Clock className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-amber-200">
            Đơn đăng ký đang chờ Admin xét duyệt
          </p>
          <p className="text-xs text-amber-200/80 leading-relaxed">
            Tài khoản Viewer của bạn vẫn hoạt động bình thường trong lúc chờ
            phê duyệt. Khi được duyệt, hệ thống sẽ tự nâng quyền lên Creator.
          </p>
        </div>
      </div>
    );
  }

  if (status === "APPROVED") {
    return (
      <div className="rounded-2xl border border-[#c7f44a]/40 bg-[#1e2616] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="w-5 h-5 text-[#c7f44a] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">
              Chúc mừng! Đơn đăng ký Creator đã được phê duyệt
            </p>
            <p className="text-xs text-[#b5bdb2]">
              {reviewedAt
                ? `Duyệt lúc ${new Date(reviewedAt).toLocaleString("vi-VN")}`
                : "Tài khoản của bạn đã có quyền Creator và phòng phát trực tiếp."}
            </p>
          </div>
        </div>
        <Link
          href="/livestreams"
          className="h-9 px-4 rounded-xl bg-[#c7f44a] hover:bg-[#d4fa66] text-[#101210] text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Vào Studio phát trực tiếp</span>
        </Link>
      </div>
    );
  }

  if (status === "REJECTED") {
    return (
      <div className="rounded-2xl border border-red-500/35 bg-red-500/10 p-5 flex items-start gap-3.5">
        <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-red-300">
            Đơn đăng ký trước đó chưa được chấp thuận
          </p>
          {rejectionReason && (
            <p className="text-xs text-red-200/90">
              <strong>Lý do từ chối:</strong> {rejectionReason}
            </p>
          )}
          <p className="text-xs text-red-200/70">
            Bạn có thể chỉnh sửa lại thông tin bên dưới và gửi xét duyệt lại.
          </p>
        </div>
      </div>
    );
  }

  return null;
}

export function ApplyCreatorView() {
  const vm = useApplyCreatorViewModel();

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void vm.handleSubmit();
  };

  const previewLinks = parsePortfolioLinks(vm.portfolioLinks);

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {/* Header giống Hình 1 */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold tracking-wider uppercase text-[#8d9689]">
                  TÀI KHOẢN / ĐĂNG KÝ CREATOR
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Bắt đầu hành trình Creator của bạn.
                </h1>
                <p className="text-xs sm:text-sm text-[#8d9689]">
                  Gửi thông tin kênh dự kiến để nâng cấp tài khoản và mở khóa
                  tính năng phát trực tiếp, đăng video trên LeeMed.
                </p>
              </div>

              <span className="rounded-lg border border-[#262b25] bg-[#141714] px-3 py-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#c7f44a]">
                {vm.latestApplication
                  ? `TRẠNG THÁI: ${vm.latestApplication.status}`
                  : "VIEWER ACCOUNT"}
              </span>
            </div>

            {vm.loading ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-pulse">
                <div className="h-96 rounded-2xl bg-[#141714] lg:col-span-8" />
                <div className="h-80 rounded-2xl bg-[#141714] lg:col-span-4" />
              </div>
            ) : (
              <>
                {vm.latestApplication && (
                  <StatusBanner
                    status={vm.latestApplication.status}
                    rejectionReason={vm.latestApplication.rejectionReason}
                    reviewedAt={vm.latestApplication.reviewedAt}
                  />
                )}

                {vm.feedbackMessage && (
                  <div className="rounded-xl border border-[#c7f44a]/35 bg-[#1e2616] px-4 py-3 text-xs text-[#c7f44a]">
                    {vm.feedbackMessage}
                  </div>
                )}

                {vm.errorMessage && (
                  <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                    {vm.errorMessage}
                  </div>
                )}

                {/* Bố cục 2 cột giống Hình 1 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Cột trái: Form theo đúng Entity CreatorApplication */}
                  <form
                    onSubmit={onFormSubmit}
                    className="lg:col-span-8 rounded-2xl border border-[#1f241e] bg-[#141714] p-6 space-y-5"
                  >
                    <div className="space-y-1 border-b border-[#1f241e] pb-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#c7f44a]">
                        HỒ SƠ ĐĂNG KÝ KÊNH
                      </p>
                      <h2 className="text-lg font-bold text-white">
                        Thông tin kênh dự kiến
                      </h2>
                      <p className="text-xs text-[#8d9689]">
                        Các trường có dấu <span className="text-red-400">*</span>{" "}
                        là bắt buộc theo mẫu xét duyệt.
                      </p>
                    </div>

                    {/* desiredChannelName */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-200">
                          Tên kênh dự kiến{" "}
                          <span className="text-red-400">*</span>
                        </label>
                        <span className="text-[11px] text-[#7c8479]">
                          {vm.desiredChannelName.length}/120
                        </span>
                      </div>
                      <input
                        type="text"
                        maxLength={120}
                        required
                        disabled={!vm.canSubmit || vm.submitting}
                        value={vm.desiredChannelName}
                        onChange={(e) =>
                          vm.setDesiredChannelName(e.target.value)
                        }
                        placeholder="Ví dụ: Lee Chiến Thần Gaming"
                        className="w-full h-10 rounded-xl border border-[#262c25] bg-[#0c0e0c] px-3.5 text-sm text-white outline-none focus:border-[#c7f44a] disabled:opacity-60"
                      />
                      <p className="mt-1 text-[11px] text-[#7c8479]">
                        Tên hiển thị công khai của kênh sau khi được duyệt.
                      </p>
                    </div>

                    {/* desiredHandle */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-200">
                          Handle kênh <span className="text-red-400">*</span>
                        </label>
                        {vm.formattedHandle && (
                          <span
                            className={`text-[11px] ${
                              vm.isHandleValid
                                ? "text-[#c7f44a]"
                                : "text-red-400"
                            }`}
                          >
                            {vm.isHandleValid
                              ? `✓ ${vm.formattedHandle} hợp lệ`
                              : "Handle 3–30 ký tự (chữ, số, ., _)"}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center h-10 rounded-xl border border-[#262c25] bg-[#0c0e0c] px-3.5 focus-within:border-[#c7f44a]">
                        <span className="text-xs text-[#7c8479] select-none">
                          leemed.com/@
                        </span>
                        <input
                          type="text"
                          maxLength={30}
                          required
                          disabled={!vm.canSubmit || vm.submitting}
                          value={vm.desiredHandle}
                          onChange={(e) =>
                            vm.setDesiredHandle(
                              e.target.value.replace(/^@+/, "")
                            )
                          }
                          placeholder="leechienthan"
                          className="flex-1 min-w-0 bg-transparent pl-1 text-sm text-white outline-none disabled:opacity-60"
                        />
                      </div>
                    </div>

                    {/* channelDescription */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-zinc-200">
                          Mô tả kênh
                        </label>
                        <span className="text-[11px] text-[#7c8479]">
                          {vm.channelDescription.length}/1000
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        maxLength={1000}
                        disabled={!vm.canSubmit || vm.submitting}
                        value={vm.channelDescription}
                        onChange={(e) =>
                          vm.setChannelDescription(e.target.value)
                        }
                        placeholder="Giới thiệu nội dung game bạn sẽ sản xuất, lịch livestream, phong cách kênh..."
                        className="w-full rounded-xl border border-[#262c25] bg-[#0c0e0c] p-3.5 text-sm text-white outline-none focus:border-[#c7f44a] disabled:opacity-60"
                      />
                    </div>

                    {/* portfolioLinks */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-200">
                          <Link2 className="w-3.5 h-3.5 text-[#c7f44a]" />
                          <span>Liên kết kênh / Portfolio tham chiếu</span>
                        </label>
                        <span className="text-[11px] text-[#7c8479]">
                          Mỗi link 1 dòng hoặc ngăn cách dấu phẩy
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        disabled={!vm.canSubmit || vm.submitting}
                        value={vm.portfolioLinks}
                        onChange={(e) => vm.setPortfolioLinks(e.target.value)}
                        placeholder={
                          "https://youtube.com/@tenkenh\nhttps://tiktok.com/@tenkenh"
                        }
                        className="w-full rounded-xl border border-[#262c25] bg-[#0c0e0c] p-3.5 text-sm text-white outline-none focus:border-[#c7f44a] disabled:opacity-60"
                      />
                      {previewLinks.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {previewLinks.map((link, idx) => (
                            <span
                              key={`${link}-${idx}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#262c25] bg-[#0f110f] px-2.5 py-1 text-[11px] text-[#c7f44a]"
                            >
                              <ExternalLink className="w-3 h-3" />
                              <span className="max-w-[220px] truncate">
                                {link}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* agreedToTerms */}
                    <label className="flex items-start gap-2.5 rounded-xl border border-[#242923] bg-[#0f110f] p-3.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vm.agreedToTerms}
                        disabled={!vm.canSubmit || vm.submitting}
                        onChange={(e) => vm.setAgreedToTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-[#2b312a] accent-[#c7f44a]"
                      />
                      <span className="text-xs leading-relaxed text-[#c6cdc3]">
                        Tôi xác nhận thông tin khai báo là chính xác và đồng ý
                        tuân thủ{" "}
                        <span className="text-[#c7f44a] font-medium">
                          Điều khoản & Nguyên tắc cộng đồng dành cho Creator
                        </span>{" "}
                        trên LeeMed. <span className="text-red-400">*</span>
                      </span>
                    </label>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#1f241e]">
                      <span className="text-[11px] text-[#7c8479]">
                        {vm.canSubmit
                          ? "Đơn sẽ được gửi trực tiếp tới hàng chờ xét duyệt."
                          : "Đơn đã gửi không thể chỉnh sửa khi đang chờ hoặc đã duyệt."}
                      </span>

                      <button
                        type="submit"
                        disabled={!vm.canSubmit || vm.submitting}
                        className="h-10 px-5 rounded-xl bg-[#c7f44a] hover:bg-[#d4fa66] text-[#101210] font-bold text-xs cursor-pointer disabled:opacity-50"
                      >
                        {vm.submitting
                          ? "Đang gửi đơn..."
                          : vm.latestApplication?.status === "REJECTED"
                          ? "Gửi lại đơn xét duyệt →"
                          : "Gửi đơn đăng ký →"}
                      </button>
                    </div>
                  </form>

                  {/* Cột phải: Thông tin hướng dẫn giống Hình 1 */}
                  <aside className="lg:col-span-4 space-y-6">
                    <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6 space-y-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#c7f44a]">
                        QUYỀN LỢI CREATOR
                      </p>
                      <h3 className="text-lg font-bold text-white">
                        Từ người chơi thành Creator.
                      </h3>

                      <div className="space-y-3.5 text-xs">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-lg bg-[#1e2616] border border-[#3a4a24] text-[#c7f44a] font-bold flex items-center justify-center shrink-0">
                            01
                          </span>
                          <div>
                            <p className="font-semibold text-white">
                              Phát trực tiếp
                            </p>
                            <p className="text-[#8d9689] mt-0.5">
                              Tạo phòng livestream, quản lý stream key và giao
                              lưu thời gian thực.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-lg bg-[#1e2616] border border-[#3a4a24] text-[#c7f44a] font-bold flex items-center justify-center shrink-0">
                            02
                          </span>
                          <div>
                            <p className="font-semibold text-white">
                              Xây dựng cộng đồng
                            </p>
                            <p className="text-[#8d9689] mt-0.5">
                              Đăng video, bài viết và thu hút người theo dõi
                              trên hồ sơ Creator.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-lg bg-[#1e2616] border border-[#3a4a24] text-[#c7f44a] font-bold flex items-center justify-center shrink-0">
                            03
                          </span>
                          <div>
                            <p className="font-semibold text-white">
                              Nhận donate & liên kết
                            </p>
                            <p className="text-[#8d9689] mt-0.5">
                              Mở khóa tính năng nhận ủng hộ xu và gắn sản phẩm
                              liên kết.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6 space-y-2.5 text-xs text-[#8d9689]">
                      <div className="flex items-center gap-2 text-white font-semibold">
                        <ShieldCheck className="w-4 h-4 text-[#c7f44a]" />
                        <span>Lưu ý khi xét duyệt</span>
                      </div>
                      <p className="leading-relaxed">
                        Tài khoản Viewer vẫn sử dụng bình thường trong thời gian
                        chờ duyệt.
                      </p>
                      <p className="leading-relaxed">
                        Handle kênh không được trùng với tài khoản đã tồn tại
                        trên hệ thống.
                      </p>
                    </div>
                  </aside>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}