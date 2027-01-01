
import Link from "next/link";
import { Suspense } from "react";
import VideoPlayer from "./VideoPlayer";

type Episode = {
  id: number;
  ch: string;
  url: string;
  date: string;
};

type AnimeDetail = {
  judul: string;
  cover?: string;
  chapter: Episode[];
};

type Stream = {
  reso: string;
  link: string;
  provide: number;
  id: number;
};

type VideoData = {
  episode_id: number;
  reso: string[];
  stream: Stream[];
};

async function getDetail(id: string): Promise<AnimeDetail | null> {
  try {
    const res = await fetch(
      `https://api.sansekai.my.id/api/anime/get-detail?urlId=${encodeURIComponent(id)}`,
      { cache: "no-store" }
    );

    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.[0] ?? null;
  } catch {
    return null;
  }
}

async function getVideo(id: string): Promise<VideoData | null> {
  try {
    const res = await fetch(
      `https://api.sansekai.my.id/api/anime/get-video?chapterUrlId=${encodeURIComponent(id)}&reso=480p`,
      { cache: "no-store" }
    );

    if (!res.ok) return null;
    const json = await res.json();
    return json.data?.[0] ?? null;
  } catch {
    return null;
  }
}

async function WatchContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ anime?: string }>;
}) {
  const { id } = await params;
  const { anime: animeId } = await searchParams;

  const [video, detail] = await Promise.all([
    getVideo(id),
    animeId ? getDetail(animeId) : Promise.resolve(null),
  ]);

  const chapters = detail?.chapter ?? [];
  const currentIndex = chapters.findIndex((ep) => ep.url === id);
  const currentEpisode = chapters[currentIndex];

  const previousEpisode =
    currentIndex >= 0 ? chapters[currentIndex + 1] : undefined;

  const nextEpisode =
    currentIndex > 0 ? chapters[currentIndex - 1] : undefined;

  const resolutions = video?.reso?.length
    ? video.reso
    : ["360p", "480p", "720p"];

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#09090f]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black">
            ANIME<span className="text-violet-500">LODI</span>
          </Link>

          <Link
            href={animeId ? `/anime/${animeId}` : "/"}
            className="rounded-full bg-zinc-800 px-4 py-2 text-sm hover:bg-violet-600"
          >
            ← Detail Anime
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-widest text-violet-400">
          ANIMELODI PLAYER
        </p>

        <h1 className="mt-2 text-2xl font-black sm:text-3xl">
          {detail?.judul || "Sedang Menonton Anime"}
        </h1>

        <p className="mb-5 mt-2 text-sm text-zinc-400">
          Episode {currentEpisode?.ch ?? id}
        </p>

        <VideoPlayer
          chapterId={id}
          initialStreams={video?.stream ?? []}
          resolutions={resolutions}
        />

        <div className="mt-5 grid grid-cols-2 gap-3">
          {previousEpisode ? (
            <Link
              href={`/watch/${previousEpisode.url}?anime=${encodeURIComponent(animeId || "")}`}
              className="rounded-xl border border-white/10 bg-zinc-900 p-4 hover:bg-zinc-800"
            >
              <span className="block text-xs text-zinc-500">
                ← Episode Sebelumnya
              </span>
              <b>Episode {previousEpisode.ch}</b>
            </Link>
          ) : (
            <div className="rounded-xl bg-zinc-900 p-4 text-sm text-zinc-600">
              Episode Sebelumnya
            </div>
          )}

          {nextEpisode ? (
            <Link
              href={`/watch/${nextEpisode.url}?anime=${encodeURIComponent(animeId || "")}`}
              className="rounded-xl bg-violet-600 p-4 text-right hover:bg-violet-500"
            >
              <span className="block text-xs text-violet-200">
                Episode Berikutnya →
              </span>
              <b>Episode {nextEpisode.ch}</b>
            </Link>
          ) : (
            <div className="rounded-xl bg-zinc-900 p-4 text-right text-sm text-zinc-600">
              Episode Berikutnya
            </div>
          )}
        </div>

        <section className="mt-9">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-black">Daftar Episode</h2>
            <span className="text-xs text-zinc-500">
              {chapters.length} Episode
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.map((ep) => (
              <Link
                key={ep.id}
                href={`/watch/${ep.url}?anime=${encodeURIComponent(animeId || "")}`}
                className={`rounded-xl border p-4 transition ${
                  ep.url === id
                    ? "border-violet-500 bg-violet-600/15"
                    : "border-white/5 bg-zinc-900 hover:border-violet-500/40"
                }`}
              >
                <b>Episode {ep.ch}</b>
                <p className="mt-1 text-xs text-zinc-500">
                  {ep.date || "Episode"}
                </p>
                {ep.url === id && (
                  <span className="mt-2 inline-block text-xs text-violet-400">
                    Sedang diputar
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      </section>

      <footer className="mt-12 border-t border-white/10 py-8 text-center">
        <p className="text-xl font-black">
          ANIME<span className="text-violet-500">LODI</span>
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Your Anime Destination.
        </p>
      </footer>
    </main>
  );
}

export default function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ anime?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#09090f] p-10 text-center text-white">
          Memuat video...
        </main>
      }
    >
      <WatchContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
