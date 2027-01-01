
import Link from "next/link";
import { Suspense } from "react";

type Anime = {
  id: number;
  url: string;
  judul: string;
  cover: string;
  lastch?: string;
  lastup?: string;
  status?: string;
};

type AnimeDetail = {
  status?: string;
};

async function getLatest(): Promise<Anime[]> {
  try {
    const res = await fetch(
      "https://api.sansekai.my.id/api/anime/get-latest",
      { next: { revalidate: 1800 } }
    );

    if (!res.ok) return [];

    const json = await res.json();
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

async function getStatus(url: string): Promise<string> {
  try {
    const res = await fetch(
      `https://api.sansekai.my.id/api/anime/get-detail?urlId=${encodeURIComponent(url)}`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return "";

    const json = await res.json();
    const detail: AnimeDetail = json.data?.[0];

    return detail?.status || "";
  } catch {
    return "";
  }
}

async function getAnimeWithStatus(anime: Anime[]): Promise<Anime[]> {
  return Promise.all(
    anime.map(async (item) => ({
      ...item,
      status: await getStatus(item.url),
    }))
  );
}

function AnimeSection({ items }: { items: Anime[] }) {
  return (
    <section id="ongoing" className="mt-12 pb-16">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
            🔥 Masih Berjalan
          </p>
          <h2 className="mt-1 text-2xl font-black">
            Anime Ongoing
          </h2>
        </div>

        <Link
          href="/kategori/ongoing"
          className="text-xs font-bold text-violet-400 hover:text-violet-300"
        >
          Lihat Semua →
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-white/5 bg-zinc-900 p-5 text-sm text-zinc-500">
          Belum ada data anime ongoing yang berhasil dimuat.
        </p>
      ) : (
        <div className="flex snap-x gap-4 overflow-x-auto pb-5">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/anime/${item.url}`}
              prefetch={false}
              className="group w-[145px] flex-none snap-start sm:w-[175px]"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-zinc-900">
                <img
                  src={item.cover}
                  alt={item.judul}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3">
                  <span className="text-xs font-semibold text-violet-300">
                    {item.lastch || "Anime terbaru"}
                  </span>
                </div>

                <span className="absolute left-2 top-2 rounded-md bg-violet-600 px-2 py-1 text-[10px] font-bold">
                  Ongoing
                </span>
              </div>

              <h3 className="mt-3 line-clamp-2 text-sm font-bold leading-snug transition group-hover:text-violet-400">
                {item.judul}
              </h3>

              <p className="mt-1 text-xs text-zinc-500">
                {item.lastup || "Update terbaru"}
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

async function HomeContent() {
  const anime = await getLatest();
  const animeWithStatus = await getAnimeWithStatus(anime);

  const ongoing = animeWithStatus.filter(
    (item) => item.status?.toLowerCase() === "ongoing"
  );

  const featured = anime[0];

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090f]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="text-2xl font-black tracking-tight">
            ANIME<span className="text-violet-500">LODI</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-zinc-400 sm:flex">
            <Link href="/" className="text-white hover:text-violet-400">
              Beranda
            </Link>
            <a href="#ongoing" className="hover:text-violet-400">
              Ongoing
            </a>
          </nav>

          <Link
            href="/search"
            className="rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold hover:bg-violet-500"
          >
            Cari Anime
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4">
        {featured && (
          <section className="relative mt-6 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
            <div className="absolute inset-0">
              <img
                src={featured.cover}
                alt=""
                className="h-full w-full object-cover opacity-25 blur-sm"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#09090f] via-[#09090f]/90 to-transparent" />
            </div>

            <div className="relative flex min-h-[340px] items-center gap-6 p-6 sm:p-10">
              <img
                src={featured.cover}
                alt={featured.judul}
                className="hidden h-64 w-44 rounded-xl object-cover shadow-2xl sm:block"
              />

              <div className="max-w-xl">
                <span className="rounded-full bg-violet-600/20 px-3 py-1 text-xs font-bold text-violet-300">
                  ANIME TERBARU
                </span>

                <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">
                  {featured.judul}
                </h1>

                <p className="mt-3 text-sm text-zinc-400">
                  {featured.lastch || "Episode terbaru"}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  Temukan anime favoritmu dan ikuti episode terbarunya
                  bersama ANIMELODI.
                </p>

                <Link
                  href={`/anime/${featured.url}`}
                  prefetch={false}
                  className="mt-6 inline-block rounded-lg bg-violet-600 px-6 py-3 text-sm font-bold hover:bg-violet-500"
                >
                  Lihat Anime →
                </Link>
              </div>
            </div>
          </section>
        )}

        <section className="mt-10">
          <div className="mb-5 text-center">
            <h2 className="text-2xl font-black tracking-wide sm:text-3xl">
              WEB ANIME{" "}
              <span className="text-violet-400">TERLENGKAP</span>
            </h2>

            <p className="mt-2 text-sm font-semibold text-zinc-300 sm:text-base">
              CARI JUDUL ANIMEMU DI SINI
            </p>
          </div>

          <form action="/search" method="GET" className="flex gap-2">
            <input
              type="search"
              name="q"
              placeholder="Cari judul anime favorit..."
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-900 px-4 py-3 text-sm outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-5 text-sm font-bold hover:bg-violet-500"
            >
              Cari
            </button>
          </form>
        </section>

        <AnimeSection items={ongoing} />
      </div>

      <footer className="border-t border-white/10 px-4 py-8 text-center">
        <h2 className="text-xl font-black">
          ANIME<span className="text-violet-500">LODI</span>
        </h2>

        <p className="mt-2 text-xs text-zinc-500">
          Your Anime Destination.
        </p>

        <p className="mt-4 text-xs text-zinc-600">
          © 2027 ANIMELODI
        </p>
      </footer>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090f] p-10 text-center text-white">
          Memuat ANIMELODI...
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
