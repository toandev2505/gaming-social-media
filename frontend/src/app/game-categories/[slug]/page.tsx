"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, Check } from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import { gameCategoryService } from "@/modules/game-categories/models/game-category.service";
import { GameCategoryResponse } from "@/modules/game-categories/models/game-category.types";

export default function GameCategoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params?.slug ?? "");

  const [category, setCategory] = useState<GameCategoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [followed, setFollowed] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    setLoading(true);
    setError(null);

    gameCategoryService
      .getBySlug(slug)
      .then((res) => {
        if (cancelled) return;
        setCategory(res);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Không tìm thấy danh mục game này.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const coverSrc =
    category?.iconUrl?.trim() ||
    `https://picsum.photos/seed/${encodeURIComponent(slug || "leemed-game")}/1200/480`;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-5 py-6 lg:px-8 max-w-[1200px] mx-auto w-full space-y-6">
          <Link
            href="/game-categories"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Danh mục game</span>
          </Link>

          {loading ? (
            <div className="h-64 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse" />
          ) : error || !category ? (
            <div className="p-10 rounded-2xl border border-zinc-800 bg-zinc-950 text-center space-y-3">
              <p className="text-sm text-zinc-300">
                {error || "Không tìm thấy danh mục game."}
              </p>
              <Link
                href="/game-categories"
                className="inline-flex h-9 px-4 items-center rounded-lg bg-[#b8f53b] text-zinc-950 font-semibold text-xs"
              >
                Về trang Danh mục game
              </Link>
            </div>
          ) : (
            <section className="rounded-2xl border border-zinc-800/80 bg-[#121215] overflow-hidden">
              <div className="h-52 w-full bg-zinc-900 overflow-hidden">
                <img
                  src={coverSrc}
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold tracking-wider uppercase text-[#b8f53b]">
                    DANH MỤC GAME · {category.slug}
                  </span>
                  <h1 className="text-2xl font-bold text-white mt-1">
                    {category.name}
                  </h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Khám phá cộng đồng, bài viết và các cuộc trò chuyện xoay quanh {category.name}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setFollowed((prev) => !prev)}
                  className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                    followed
                      ? "bg-[#b8f53b]/15 border border-[#b8f53b]/50 text-[#b8f53b]"
                      : "bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950"
                  }`}
                >
                  {followed ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Đang theo dõi</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Theo dõi danh mục</span>
                    </>
                  )}
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}