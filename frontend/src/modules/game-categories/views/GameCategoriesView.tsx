"use client";

import Link from "next/link";
import {
  Plus,
  Check,
  ArrowUpRight,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import {
  CategorySortMode,
  useGameCategoriesViewModel,
} from "../viewmodels/useGameCategoriesViewModel";

const HERO_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80";

export function GameCategoriesView() {
  const vm = useGameCategoriesViewModel();

  const displayedCategories = vm.showAllExpanded
    ? vm.categories
    : vm.categories.slice(0, 8);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header
        searchValue={vm.searchKeyword}
        onSearchChange={vm.setSearchKeyword}
        rightActions={
          vm.isAdmin ? (
            <button
              type="button"
              onClick={vm.openCreateModal}
              className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tạo danh mục</span>
            </button>
          ) : undefined
        }
      />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-5 py-6 lg:px-8 space-y-6 max-w-[1440px] mx-auto w-full">
          {/* Page Header */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl lg:text-[26px] font-bold tracking-tight text-white">
                Danh mục game
              </h1>
              <p className="text-xs text-zinc-400 mt-1">
                Khám phá tựa game tiếp theo. Luôn có một cộng đồng dành cho mọi game thủ.
              </p>
            </div>
          </div>

          {/* Hero Banner */}
          <section className="relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-gradient-to-r from-[#141712] via-[#111315] to-[#0d1117] grid grid-cols-1 lg:grid-cols-12 min-h-[148px]">
            <div className="lg:col-span-7 p-6 lg:px-7 lg:py-6 flex flex-col justify-center space-y-2 z-10">
              <span className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#b8f53b]">
                THẾ GIỚI RỘNG LỚN. ĐỒNG ĐỘI TUYỆT VỜI.
              </span>
              <h2 className="text-xl lg:text-2xl font-bold text-white tracking-tight">
                Đồng đội của bạn đã sẵn sàng nhập cuộc.
              </h2>
              <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
                Theo dõi một tựa game để đưa các luồng phát trực tiếp, video và cuộc trò chuyện mới nhất vào bảng tin của bạn.
              </p>
            </div>

            <div className="lg:col-span-5 relative min-h-[120px] lg:min-h-full">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Khám phá cộng đồng game trên LeeMed"
                className="w-full h-full object-cover object-center opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#111315] via-[#111315]/40 to-transparent" />
            </div>
          </section>

          {/* Genre Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => vm.setSelectedGenre("ALL")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                vm.selectedGenre === "ALL"
                  ? "bg-white text-zinc-950 font-semibold"
                  : "bg-zinc-900/90 text-zinc-400 border border-zinc-800 hover:text-white"
              }`}
            >
              Tất cả game
            </button>

            {vm.genreChips.map((genre) => {
              const active =
                vm.selectedGenre.toLowerCase() === genre.toLowerCase();
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => vm.setSelectedGenre(genre)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                    active
                      ? "bg-white text-zinc-950 font-semibold"
                      : "bg-zinc-900/90 text-zinc-400 border border-zinc-800 hover:text-white"
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          {/* Alerts */}
          {vm.errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300 flex items-center justify-between">
              <span>{vm.errorMessage}</span>
              <button
                type="button"
                onClick={vm.refresh}
                className="px-2.5 py-1 rounded bg-red-900/70 text-white cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {vm.feedbackMessage && (
            <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
              {vm.feedbackMessage}
            </div>
          )}

          {/* Section Title + Sort Control */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">
              Game thịnh hành nhất
            </h2>

            <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
              <label htmlFor="category-sort" className="sr-only">
                Sắp xếp danh mục
              </label>
              <select
                id="category-sort"
                value={vm.sortMode}
                onChange={(e) =>
                  vm.setSortMode(e.target.value as CategorySortMode)
                }
                className="bg-transparent text-zinc-400 hover:text-white outline-none cursor-pointer"
              >
                <option value="live-activity" className="bg-zinc-950 text-zinc-200">
                  Sắp xếp theo hoạt động trực tiếp
                </option>
                <option value="name" className="bg-zinc-950 text-zinc-200">
                  Sắp xếp theo tên (A - Z)
                </option>
              </select>
            </div>
          </div>

          {/* Category Cards Grid */}
          {vm.loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse"
                />
              ))}
            </div>
          ) : displayedCategories.length === 0 ? (
            <div className="p-10 rounded-2xl border border-zinc-800/80 bg-zinc-950 text-center space-y-3">
              <p className="text-sm text-zinc-300">
                Chưa tìm thấy danh mục game phù hợp.
              </p>
              {vm.selectedGenre !== "ALL" || vm.searchKeyword ? (
                <button
                  type="button"
                  onClick={() => {
                    vm.setSelectedGenre("ALL");
                    vm.setSearchKeyword("");
                  }}
                  className="h-9 px-4 rounded-lg bg-[#b8f53b] text-zinc-950 font-semibold text-xs cursor-pointer"
                >
                  Xem tất cả danh mục
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {displayedCategories.map((category) => {
                const isFollowed = vm.followedIds.includes(category.id);

                return (
                  <article
                    key={category.id}
                    className="group rounded-2xl border border-zinc-800/80 bg-[#121215] hover:border-zinc-700 overflow-hidden flex flex-col transition"
                  >
                    {/* Cover Image + Tag Badge */}
                    <Link
                      href={`/game-categories/${encodeURIComponent(category.slug)}`}
                      className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 block"
                    >
                      <img
                        src={category.coverImageUrl}
                        alt={category.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm border border-white/10 text-[9px] font-bold tracking-wider uppercase text-zinc-200">
                        {category.tagLabel}
                      </span>

                      {vm.isAdmin && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            vm.deleteCategory(category);
                          }}
                          title="Xóa danh mục"
                          className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/75 text-zinc-300 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </Link>

                    {/* Card Body */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                      <div>
                        <Link
                          href={`/game-categories/${encodeURIComponent(category.slug)}`}
                          className="text-sm font-bold text-white hover:text-[#b8f53b] transition line-clamp-1"
                        >
                          {category.name}
                        </Link>
                        <div className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#b8f53b] shrink-0" />
                          <span>{category.statusText}</span>
                          <span>·</span>
                          <span>/{category.slug}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => vm.toggleFollowCategory(category)}
                        className={`w-full h-8 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          isFollowed
                            ? "bg-[#b8f53b]/15 border border-[#b8f53b]/50 text-[#b8f53b]"
                            : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200"
                        }`}
                      >
                        {isFollowed ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đang theo dõi</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Theo dõi danh mục</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom Discovery Callout Banner */}
          <section className="rounded-2xl border border-zinc-800/80 bg-[#121215] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white">
                Một tựa game mới. Một hội nhóm mới.
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Khám phá những cộng đồng nhỏ hơn và tìm ra tựa game bạn yêu thích mà chưa từng biết tới.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                vm.setSelectedGenre("ALL");
                vm.setShowAllExpanded((prev) => !prev);
              }}
              className="h-9 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-[#b8f53b]" />
              <span>
                {vm.showAllExpanded
                  ? "Thu gọn danh sách"
                  : "Khám phá tất cả danh mục"}
              </span>
            </button>
          </section>

          <p className="text-center text-[11px] text-zinc-500 pt-1">
            • Hoạt động trực tiếp được cập nhật liên tục trong ngày. Hành trình khám phá tiếp theo của bạn bắt đầu tại đây.
          </p>
        </main>
      </div>

      <Footer />

      {/* Admin Create Category Modal */}
      {vm.createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Thêm danh mục game mới
              </h2>
              <button
                type="button"
                onClick={vm.closeCreateModal}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Tên danh mục game *
                </label>
                <input
                  type="text"
                  value={vm.draftName}
                  onChange={(e) => vm.setDraftName(e.target.value)}
                  placeholder="Ví dụ: VALORANT, Liên Quân Mobile..."
                  className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Slug (tự tạo nếu để trống)
                </label>
                <input
                  type="text"
                  value={vm.draftSlug}
                  onChange={(e) => vm.setDraftSlug(e.target.value)}
                  placeholder="valorant"
                  className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Ảnh biểu tượng / ảnh bìa (URL)
                </label>
                <input
                  type="url"
                  value={vm.draftIconUrl}
                  onChange={(e) => vm.setDraftIconUrl(e.target.value)}
                  placeholder="https://example.com/icon.png"
                  className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={vm.closeCreateModal}
                disabled={vm.submitting}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={vm.submitCreateCategory}
                disabled={vm.submitting}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs disabled:opacity-50 cursor-pointer"
              >
                {vm.submitting ? "Đang tạo..." : "Lưu danh mục"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}