"use client";

import React from "react";
import { Gamepad2, ImageIcon, Link2, Sparkles, X } from "lucide-react";

export interface CreateGameCategoryModalProps {
  open: boolean;
  name: string;
  slug: string;
  iconUrl: string;
  submitting: boolean;
  errorMessage?: string | null;
  onChangeName: (value: string) => void;
  onChangeSlug: (value: string) => void;
  onChangeIconUrl: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const FALLBACK_COVER = "/images/video-placeholder.jpg";

export function CreateGameCategoryModal({
  open,
  name,
  slug,
  iconUrl,
  submitting,
  errorMessage,
  onChangeName,
  onChangeSlug,
  onChangeIconUrl,
  onClose,
  onSubmit,
}: CreateGameCategoryModalProps) {
  if (!open) return null;

  const previewTitle = name.trim() || "Tên tựa game mới";
  const previewSlug = slug.trim() || "ten-tua-game-moi";
  const previewCover =
    iconUrl.trim() ||
    `https://picsum.photos/seed/${encodeURIComponent(previewSlug)}/640/360`;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#0c0d0f] text-zinc-100 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#b8f53b]/15 border border-[#b8f53b]/30 flex items-center justify-center text-[#b8f53b]">
              <Gamepad2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Tạo danh mục game mới
              </h2>
              <p className="text-[11px] text-zinc-400">
                Thêm danh mục game mới cho hệ thống LeeMed.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-zinc-300">
                    Tên danh mục game <span className="text-red-400">*</span>
                  </label>
                  <span className="text-[10px] text-zinc-500">
                    {name.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={100}
                  required
                  value={name}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder="Ví dụ: Ninja Rebirth, Liên Quân Mobile..."
                  className="w-full h-10 rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#b8f53b] transition"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300">
                    <Link2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Đường dẫn tĩnh (Slug)</span>
                  </label>
                  <span className="text-[10px] text-zinc-500">
                    {slug.length}/120
                  </span>
                </div>
                <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 h-10 focus-within:border-[#b8f53b] transition">
                  <span className="text-[11px] text-zinc-500 select-none pr-1">
                    /game-categories/
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={slug}
                    onChange={(e) => onChangeSlug(e.target.value)}
                    placeholder="ninja-rebirth"
                    className="flex-1 bg-transparent text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300">
                    <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Ảnh bìa / Icon URL (tùy chọn)</span>
                  </label>
                  <span className="text-[10px] text-zinc-500">
                    {iconUrl.length}/500
                  </span>
                </div>
                <input
                  type="url"
                  maxLength={500}
                  value={iconUrl}
                  onChange={(e) => onChangeIconUrl(e.target.value)}
                  placeholder="https://example.com/game-cover.jpg"
                  className="w-full h-10 rounded-xl border border-zinc-800 bg-zinc-900/90 px-3.5 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#b8f53b] transition"
                />
                <p className="text-[11px] text-zinc-500 mt-1">
                  Để trống nếu muốn hệ thống tự tạo ảnh bìa mặc định theo tên game.
                </p>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400">
                  <Sparkles className="w-3 h-3 text-[#b8f53b]" />
                  <span>Xem trước thẻ danh mục</span>
                </div>

                <div className="rounded-2xl border border-zinc-800/90 bg-zinc-950 overflow-hidden">
                  <div className="aspect-video w-full bg-zinc-900 relative overflow-hidden">
                    <img
                      src={previewCover}
                      alt={previewTitle}
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (el.dataset.fallbackApplied) return;
                        el.dataset.fallbackApplied = "true";
                        el.src = FALLBACK_COVER;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[9px] font-bold tracking-wider uppercase text-[#b8f53b]">
                      CỘNG ĐỒNG GAME
                    </span>
                  </div>

                  <div className="p-3.5 space-y-1.5">
                    <p className="text-sm font-bold text-white line-clamp-1">
                      {previewTitle}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate">
                      @{previewSlug}
                    </p>
                    <div className="pt-1 flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-zinc-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#b8f53b]" />
                        Đang hoạt động
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#b8f53b]/15 text-[#b8f53b] font-semibold text-[10px]">
                        Theo dõi
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{submitting ? "Đang tạo..." : "Tạo danh mục"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}