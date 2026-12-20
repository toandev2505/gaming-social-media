"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Gamepad2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ApiError } from "@/core/api/http-client";
import { gameCategoryService } from "@/modules/game-categories/models/game-category.service";
import {
  GameCategoryResponse,
  UpdateGameCategoryRequest,
} from "@/modules/game-categories/models/game-category.types";
import { slugifyCategoryName } from "@/modules/game-categories/viewmodels/useGameCategoriesViewModel";
import { CreateGameCategoryModal } from "@/modules/game-categories/views/CreateGameCategoryModal";

interface EditDraft {
  id: number;
  name: string;
  slug: string;
  iconUrl: string;
  status: boolean;
}

const FALLBACK_COVER = "/images/video-placeholder.jpg";

export function AdminGameCategoriesView() {
  const [items, setItems] = useState<GameCategoryResponse[]>([]);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [draftIconUrl, setDraftIconUrl] = useState("");
  const [creating, setCreating] = useState(false);

  const [editDraft, setEditDraft] = useState<EditDraft | null>(null);
  const [updating, setUpdating] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await gameCategoryService.getCategories(includeInactive);
      setItems(data);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Không thể tải danh sách danh mục game."
      );
    } finally {
      setLoading(false);
    }
  }, [includeInactive]);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.slug || "").toLowerCase().includes(q) ||
        String(item.id).includes(q)
    );
  }, [items, search]);

  const handleOpenCreate = () => {
    setDraftName("");
    setDraftSlug("");
    setSlugTouched(false);
    setDraftIconUrl("");
    setErrorMessage(null);
    setCreateOpen(true);
  };

  const handleCreateNameChange = (value: string) => {
    setDraftName(value);
    if (!slugTouched) {
      setDraftSlug(slugifyCategoryName(value));
    }
  };

  const handleCreateSlugChange = (value: string) => {
    setSlugTouched(true);
    setDraftSlug(slugifyCategoryName(value));
  };

  const handleCreateSubmit = async () => {
    const name = draftName.trim();
    if (!name) {
      setErrorMessage("Tên danh mục game không được để trống.");
      return;
    }
    const slug = (draftSlug.trim() || slugifyCategoryName(name)).slice(0, 120);

    try {
      setCreating(true);
      setErrorMessage(null);
      await gameCategoryService.create({
        name,
        slug,
        iconUrl: draftIconUrl.trim() || undefined,
        status: true,
      });
      setCreateOpen(false);
      setFeedbackMessage(`Đã tạo danh mục "${name}".`);
      await loadCategories();
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể tạo danh mục game."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleOpenEdit = (item: GameCategoryResponse) => {
    setErrorMessage(null);
    setEditDraft({
      id: item.id,
      name: item.name,
      slug: item.slug || "",
      iconUrl: item.iconUrl || "",
      status: Boolean(item.status),
    });
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDraft) return;

    const name = editDraft.name.trim();
    if (!name) {
      setErrorMessage("Tên danh mục game không được để trống.");
      return;
    }

    const payload: UpdateGameCategoryRequest = {
      name,
      slug: (editDraft.slug.trim() || slugifyCategoryName(name)).slice(0, 120),
      iconUrl: editDraft.iconUrl.trim() || undefined,
      status: editDraft.status,
    };

    try {
      setUpdating(true);
      setErrorMessage(null);
      await gameCategoryService.update(editDraft.id, payload);
      setEditDraft(null);
      setFeedbackMessage(`Đã cập nhật danh mục "${name}".`);
      await loadCategories();
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Không thể cập nhật danh mục game."
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleStatus = async (item: GameCategoryResponse) => {
    try {
      setBusyId(item.id);
      setErrorMessage(null);
      await gameCategoryService.update(item.id, {
        name: item.name,
        slug: item.slug,
        iconUrl: item.iconUrl || undefined,
        status: !item.status,
      });
      setFeedbackMessage(
        !item.status
          ? `Đã bật hoạt động cho "${item.name}".`
          : `Đã tạm ẩn "${item.name}".`
      );
      await loadCategories();
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Không thể đổi trạng thái danh mục."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: GameCategoryResponse) => {
    if (!window.confirm(`Xóa vĩnh viễn danh mục "${item.name}"?`)) return;
    try {
      setBusyId(item.id);
      setErrorMessage(null);
      await gameCategoryService.delete(item.id);
      setFeedbackMessage(`Đã xóa danh mục "${item.name}".`);
      await loadCategories();
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể xóa danh mục game."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-900 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard Admin</span>
            </Link>
            <span>/</span>
            <span className="text-[#b8f53b]">Danh mục game</span>
          </div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-6 h-6 text-[#b8f53b]" />
            <span>Quản lý danh mục game</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadCategories()}
            className="h-9 px-3 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tải lại</span>
          </button>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="h-9 px-4 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm danh mục</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, slug hoặc ID..."
            className="w-full h-9 pl-9 pr-3 rounded-xl border border-zinc-800 bg-zinc-950 text-xs text-white outline-none focus:border-[#b8f53b]"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={includeInactive}
            onChange={(e) => setIncludeInactive(e.target.checked)}
            className="rounded border-zinc-700 bg-zinc-900 accent-[#b8f53b]"
          />
          <span>Hiển thị cả danh mục tạm ẩn</span>
        </label>
      </div>

      {errorMessage && !createOpen && !editDraft && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300">
          {errorMessage}
        </div>
      )}

      {feedbackMessage && (
        <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b] flex items-center justify-between">
          <span>{feedbackMessage}</span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800/80 bg-zinc-900/60 text-zinc-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Danh mục</th>
                <th className="py-3 px-4">Slug</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-500">
                    Đang tải danh mục...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-500">
                    Không có danh mục game nào.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isBusy = busyId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-zinc-900/40">
                      <td className="py-3 px-4 text-zinc-500 font-mono">
                        #{item.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.iconUrl || FALLBACK_COVER}
                            alt={item.name}
                            onError={(e) => {
                              const el = e.currentTarget;
                              if (el.dataset.fallbackApplied) return;
                              el.dataset.fallbackApplied = "true";
                              el.src = FALLBACK_COVER;
                            }}
                            className="w-12 h-8 rounded-md object-cover border border-zinc-800 bg-zinc-900 shrink-0"
                          />
                          <span className="font-semibold text-white">
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-zinc-400 font-mono">
                        {item.slug}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleStatus(item)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                            item.status
                              ? "bg-[#b8f53b]/15 text-[#b8f53b] border border-[#b8f53b]/30"
                              : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                          }`}
                        >
                          {item.status ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Hoạt động</span>
                            </>
                          ) : (
                            <span>Tạm ẩn</span>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleOpenEdit(item)}
                            className="h-8 px-2.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(item)}
                            className="h-8 px-2.5 rounded-lg border border-red-900/60 bg-red-950/40 hover:bg-red-950/80 text-red-400 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CreateGameCategoryModal
        open={createOpen}
        name={draftName}
        slug={draftSlug}
        iconUrl={draftIconUrl}
        submitting={creating}
        errorMessage={createOpen ? errorMessage : null}
        onChangeName={handleCreateNameChange}
        onChangeSlug={handleCreateSlugChange}
        onChangeIconUrl={setDraftIconUrl}
        onClose={() => !creating && setCreateOpen(false)}
        onSubmit={() => void handleCreateSubmit()}
      />

      {editDraft && (
        <div
          onClick={() => !updating && setEditDraft(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <form
            onSubmit={(e) => void handleUpdateSubmit(e)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#0c0d0f] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Sửa danh mục #{editDraft.id}
              </h2>
              <button
                type="button"
                onClick={() => !updating && setEditDraft(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300">
                {errorMessage}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Tên danh mục</label>
                <input
                  type="text"
                  maxLength={100}
                  required
                  value={editDraft.name}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, name: e.target.value })
                  }
                  className="w-full h-10 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Slug</label>
                <input
                  type="text"
                  maxLength={120}
                  value={editDraft.slug}
                  onChange={(e) =>
                    setEditDraft({
                      ...editDraft,
                      slug: slugifyCategoryName(e.target.value),
                    })
                  }
                  className="w-full h-10 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Icon URL</label>
                <input
                  type="url"
                  maxLength={500}
                  value={editDraft.iconUrl}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, iconUrl: e.target.value })
                  }
                  className="w-full h-10 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-zinc-200 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editDraft.status}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, status: e.target.checked })
                  }
                  className="rounded border-zinc-700 bg-zinc-900 accent-[#b8f53b]"
                />
                <span>Đang hoạt động</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => setEditDraft(null)}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs text-zinc-300 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={updating}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs cursor-pointer disabled:opacity-50"
              >
                {updating ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}