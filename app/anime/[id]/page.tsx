import { Suspense } from "react";
import Link from "next/link";

type Episode = {
  id: number;
  ch: string;
  url: string;
  date: string;
};

type AnimeDetail = {
  judul: string;
  cover: string;
  status: string;
  rating: string;
  type: string;
  author: string;
  genre: string[];
  sinopsis: string;
  chapter: Episode[];
};

async function getDetail(id: string): Promise<AnimeDetail | null> {
  try {
    const res = await fetch(
      `https://api.sansekai.my.id/api/anime/get-detail?urlId=${encodeURIComponent(id)}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) return null;

    const result = await res.json();
    return result.data?.[0] ?? null;
  } catch {
    return null;
  }
}

async function AnimeContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const anime = await getDetail(id);

  if (!anime) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090f] p-5 text-white">
        Anime tidak ditemukan.
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090f] text-white">

      <header className="border-b border-white/10 bg-[#09090f]">
        <div className="mx-auto flex max-w-6xl items-center justify-between p-4">
          <Link href="/" className="text-2xl font-black">
            ANIME<span className="text-violet-500">LODI</span>
          </Link>

          <Link
            href="/search"
            className="rounded-full bg-zinc-800 px-4 py-2 text-sm hover:bg-violet-600"
          >
            Cari Anime
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <img
            src={anime.cover}
            alt=""
            className="h-full w-full object-cover opacity-20 blur-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090f] via-[#09090f]/90 to-[#09090f]/60" />
        </div>

        <div className="relative mx-auto max-w-6xl p-5 py-10 sm:py-14">
          <Link
            href="/"
            className="mb-8 inline-block text-sm text-zinc-400 hover:text-white"
          >
            ← Kembali ke Beranda
          </Link>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-9">

            <img
              src={anime.cover}
              alt={anime.judul}
              className="w-40 rounded-2xl shadow-2xl sm:w-60"
            />

            <div className="flex-1">
              <span className="rounded-full bg-violet-600/20 px-3 py-1 text-xs font-bold text-violet-300">
                {anime.type || "ANIME"}
              </span>

              <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
                {anime.judul}
              </h1>

              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <span className="rounded-lg bg-yellow-500/10 px-3 py-2 text-yellow-400">
                  ★ {anime.rating || "-"}
                </span>

                <span className="rounded-lg bg-zinc-800 px-3 py-2 text-zinc-300">
                  {anime.status || "Unknown"}
                </span>
              </div>

              <div className="mt-5 space-y-2 text-sm text-zinc-400">
                <p>
                  <span className="text-zinc-200">Studio / Author:</span>{" "}
                  {anime.author || "-"}
                </p>

                <p>
                  <span className="text-zinc-200">Total episode:</span>{" "}
                  {anime.chapter?.length || 0}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {anime.genre?.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {anime.chapter?.[0] && (
                <Link
                  href={`/watch/${anime.chapter[0].url}?anime=${encodeURIComponent(id)}`}
                  className="mt-7 inline-block rounded-xl bg-violet-600 px-7 py-3 font-bold transition hover:bg-violet-500"
                >
                  Mulai Menonton →
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">

        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
          <h2 className="mb-3 text-xl font-bold">
            Sinopsis
          </h2>

          <p className="text-sm leading-7 text-zinc-400">
            {anime.sinopsis || "Sinopsis belum tersedia."}
          </p>
        </div>

        <div className="mb-5 mt-10 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Episode list
            </p>
            <h2 className="mt-1 text-2xl font-black">
              Daftar Episode
            </h2>
          </div>

          <span className="text-xs text-zinc-500">
            {anime.chapter?.length || 0} Episode
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {anime.chapter?.map((ep) => (
            <Link
              key={ep.id}
              href={`/watch/${ep.url}?anime=${encodeURIComponent(id)}`}
              className="group flex items-center justify-between rounded-xl border border-white/5 bg-zinc-900 p-4 transition hover:border-violet-500/50 hover:bg-zinc-800"
            >
              <div>
                <p className="font-bold group-hover:text-violet-400">
                  Episode {ep.ch}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {ep.date || "Episode"}
                </p>
              </div>

              <span className="rounded-lg bg-violet-600/15 px-4 py-2 text-sm font-bold text-violet-400">
                Tonton →
              </span>
            </Link>
          ))}
        </div>

      </section>

      <footer className="mt-10 border-t border-white/10 p-8 text-center">
        <h2 className="text-xl font-black">
          ANIME<span className="text-violet-500">LODI</span>
        </h2>
        <p className="mt-2 text-xs text-zinc-500">
          Your Anime Destination.
        </p>
      </footer>

    </main>
  );
}
export default function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090f] p-10 text-center text-white">
          Memuat detail anime...
        </main>
      }
    >
      <AnimeContent params={params} />
    </Suspense>
  );
}