"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { useUploadVideoViewModel } from "../viewmodels/useUploadVideoViewModel";
import { VideoResponse } from "../models/video.types";
import { gameCategoryService } from "@/modules/game-categories/models/game-category.service";
import { GameCategoryResponse } from "@/modules/game-categories/models/game-category.types";

interface UploadVideoModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (video: VideoResponse) => void;
}

export function UploadVideoModal({
  open,
  onClose,
  onCreated,
}: UploadVideoModalProps) {
  const vm = useUploadVideoViewModel((created) => {
    onCreated(created);
    onClose();
  });

  const [categories, setCategories] = useState<GameCategoryResponse[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoadingCategories(true);
    gameCategoryService
      .getCategories(false)
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoadingCategories(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  const selectedCategory = useMemo(() => {
    const id = Number(vm.gameCategoryId);
    if (!Number.isFinite(id) || id <= 0) return null;
    return categories.find((c) => c.id === id) ?? null;
  }, [categories, vm.gameCategoryId]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.slug || "").toLowerCase().includes(q) ||
        String(c.id).includes(q)
    );
  }, [categories, categorySearch]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-zinc-950 border border-zinc-800 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">Đăng video mới</h2>
            <p className="text-xs text-zinc-400">
              Gửi metadata, liên kết video và ảnh thumbnail lên hệ thống.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={vm.handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Tiêu đề video *
            </label>
            <input
              type="text"
              value={vm.title}
              onChange={(e) => vm.setTitle(e.target.value)}
              placeholder="Ví dụ: Highlight combat cuối trận"
              className="w-full h-10 px-3.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#b8f53b]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Đường dẫn video (videoUrl) *
            </label>
            <input
              type="url"
              value={vm.videoUrl}
              onChange={(e) => vm.setVideoUrl(e.target.value)}
              placeholder="https://.../video.mp4"
              className="w-full h-10 px-3.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#b8f53b]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-zinc-300">
                Ảnh thumbnail (thumbnailUrl)
              </label>
              <input
                type="url"
                value={vm.thumbnailUrl}
                onChange={(e) => vm.setThumbnailUrl(e.target.value)}
                placeholder="https://.../thumb.jpg"
                className="w-full h-10 px-3.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#b8f53b]"
              />
            </div>

            <div ref={dropdownRef} className="space-y-1.5 relative">
              <label className="block text-xs font-medium text-zinc-300">
                Danh mục game
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex-1 h-10 px-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-sm text-white flex items-center justify-between gap-2 focus:outline-none focus:border-[#b8f53b] cursor-pointer"
                >
                  <span className="truncate">
                    {loadingCategories
                      ? "Đang tải..."
                      : selectedCategory
                        ? selectedCategory.name
                        : vm.gameCategoryId
                          ? `#${vm.gameCategoryId}`
                          : "Chọn danh mục game"}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {vm.gameCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      vm.setGameCategoryId("");
                      setCategorySearch("");
                    }}
                    title="Bỏ chọn danh mục"
                    className="h-10 w-9 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {dropdownOpen && (
                <div className="absolute left-0 right-0 mt-1 rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl z-30 overflow-hidden">
                  <div className="p-2 border-b border-zinc-800/80 relative">
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-4.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      placeholder="Tìm danh mục game..."
                      autoFocus
                      className="w-full h-8 pl-8 pr-7 rounded-lg border border-zinc-800 bg-zinc-900 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#b8f53b]"
                    />
                    {categorySearch && (
                      <button
                        type="button"
                        onClick={() => setCategorySearch("")}
                        aria-label="Xóa tìm kiếm"
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <ul className="max-h-52 overflow-y-auto py-1 text-xs">
                    <li>
                      <button
                        type="button"
                        onClick={() => {
                          vm.setGameCategoryId("");
                          setDropdownOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-zinc-900 cursor-pointer ${
                          !vm.gameCategoryId
                            ? "text-[#b8f53b] font-semibold"
                            : "text-zinc-400"
                        }`}
                      >
                        <span>Không chọn danh mục</span>
                        {!vm.gameCategoryId && <Check className="w-3.5 h-3.5" />}
                      </button>
                    </li>

                    {filteredCategories.length === 0 ? (
                      <li className="px-3 py-3 text-center text-zinc-500">
                        Không tìm thấy danh mục.
                      </li>
                    ) : (
                      filteredCategories.map((cat) => {
                        const active = String(cat.id) === String(vm.gameCategoryId);
                        return (
                          <li key={cat.id}>
                            <button
                              type="button"
                              onClick={() => {
                                vm.setGameCategoryId(String(cat.id));
                                setDropdownOpen(false);
                              }}
                              className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-zinc-900 cursor-pointer ${
                                active
                                  ? "text-[#b8f53b] font-semibold"
                                  : "text-zinc-200"
                              }`}
                            >
                              <span className="truncate">{cat.name}</span>
                              {active && (
                                <Check className="w-3.5 h-3.5 shrink-0" />
                              )}
                            </button>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Thời lượng (giây - durationSeconds)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={vm.durationSeconds}
              onChange={(e) => vm.setDurationSeconds(e.target.value)}
              placeholder="300"
              className="w-full h-10 px-3.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#b8f53b]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Mô tả
            </label>
            <textarea
              rows={3}
              value={vm.description}
              onChange={(e) => vm.setDescription(e.target.value)}
              placeholder="Mô tả ngắn về trận đấu, mẹo chơi hoặc nội dung video..."
              className="w-full p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#b8f53b]"
            />
          </div>

          {vm.errorMessage && (
            <div className="p-3 rounded-lg bg-red-950/60 border border-red-800/70 text-xs text-red-300">
              {vm.errorMessage}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-300 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={vm.submitting}
              className="h-10 px-5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] disabled:opacity-60 text-xs font-semibold text-zinc-950 cursor-pointer"
            >
              {vm.submitting ? "Đang đăng..." : "Đăng video"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}