
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type Anime = {
  id: string;
  url: string;
  judul: string;
  cover: string;
  status: string;
  score?: string;
  studio?: string;
  total_episode?: number;
};

async function getAnime(): Promise<Anime[]> {
  try {
    const res = await fetch(
      "https://api.sansekai.my.id/api/anime/get-recommended",
      { cache: "no-store" }
    );

    if (!res.ok) return [];

    const json = await res.json();
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

async function CategoryContent({
  params,
}: {
  params: Promise<{ status: string }>;
}) {
  const { status } = await params;

  if (!["ongoing", "completed"].includes(status)) {
    notFound();
  }

  const allAnime = await getAnime();

  const anime = allAnime.filter(
    (item) => item.status?.toLowerCase() === status
  );

  const isOngoing = status === "ongoing";
  const title = isOngoing ? "Anime Ongoing" : "Anime Completed";

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5">
          <Link href="/" className="text-2xl font-black">
            ANIME<span className="text-violet-500">LODI</span>
          </Link>

          <Link
            href="/"
            className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/10"
          >
            ← Beranda
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
          Koleksi ANIMELODI
        </p>

        <div className="mt-2 flex items-end justify-between">
          <h1 className="text-3xl font-black sm:text-4xl">
            {title}
          </h1>

          <span className="text-sm text-zinc-500">
            {anime.length} anime
          </span>
        </div>

        <p className="mt-3 text-sm text-zinc-400">
          {isOngoing
            ? "Ikuti anime yang masih berlanjut."
            : "Nikmati anime yang sudah menyelesaikan ceritanya."}
        </p>

        {anime.length === 0 ? (
          <div className="mt-10 rounded-xl border border-white/10 bg-zinc-900 p-8 text-center">
            <p className="text-zinc-400">
              Belum ada anime dalam kategori ini.
            </p>
          </div>
        ) : (
          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {anime.map((item) => (
              <Link
                key={item.id}
                href={`/anime/${item.url}`}
                prefetch={false}
                className="group min-w-0"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-zinc-900">
                  <img
                    src={item.cover}
                    alt={item.judul}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />

                  <span
                    className={`absolute left-2 top-2 rounded-md px-2 py-1 text-[10px] font-bold ${
                      isOngoing
                        ? "bg-violet-600"
                        : "bg-emerald-600"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <h2 className="mt-3 line-clamp-2 text-sm font-bold leading-snug group-hover:text-violet-400">
                  {item.judul}
                </h2>

                <p className="mt-1 text-xs text-zinc-500">
                  ⭐ {item.score || "-"} · {item.total_episode || "?"} Episode
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ status: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090f] p-10 text-center text-white">
          Memuat kategori...
        </main>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
