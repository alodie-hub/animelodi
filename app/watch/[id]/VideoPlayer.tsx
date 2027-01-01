
"use client";

import { useState } from "react";

type Stream = {
  reso: string;
  link: string;
  provide: number;
  id: number;
};

type Props = {
  chapterId: string;
  initialStreams: Stream[];
  resolutions: string[];
};

function serverName(stream: Stream) {
  if (stream.provide === 871) return "Animeverse";
  if (stream.provide === 11) return "Pixeldrain";
  return `Server ${stream.provide}`;
}

export default function VideoPlayer({
  chapterId,
  initialStreams,
  resolutions,
}: Props) {
  const [streams, setStreams] = useState(initialStreams);
  const [resolution, setResolution] = useState(
    initialStreams[0]?.reso || resolutions[0] || "480p"
  );
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const activeStream = streams[selected];

  async function changeResolution(value: string) {
    setResolution(value);
    setLoading(true);
    setError("");

    try {
      const quality = value;
      const response = await fetch(
        `https://api.sansekai.my.id/api/anime/get-video?chapterUrlId=${encodeURIComponent(chapterId)}&reso=${encodeURIComponent(quality)}`
      );

      if (!response.ok) throw new Error("Gagal mengambil video");

      const json = await response.json();
      const newStreams: Stream[] = json.data?.[0]?.stream ?? [];

      setStreams(newStreams);
      setSelected(0);

      if (newStreams.length === 0) {
        setError("Sumber video untuk resolusi ini belum tersedia.");
      }
    } catch {
      setError("Gagal mengambil sumber video. Coba lagi.");
      setStreams([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black">
        {loading ? (
          <p className="text-sm text-violet-300">
            Memuat video...
          </p>
        ) : activeStream ? (
          <video
            key={activeStream.link}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full bg-black"
          >
            <source src={activeStream.link} type="video/mp4" />
            Browser kamu belum mendukung pemutar video.
          </video>
        ) : (
          <div className="max-w-sm px-5 text-center">
            <div className="mb-4 text-4xl text-violet-400">▶</div>
            <h2 className="text-lg font-bold">
              {error || "Sumber video belum tersedia"}
            </h2>
            <p className="mt-2 text-sm text-zinc-500">
              Pilih server atau resolusi lain jika tersedia.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 rounded-2xl border border-white/10 bg-zinc-900 p-5 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold">
            Pilih Resolusi
          </label>
          <select
            value={resolution}
            disabled={loading}
            onChange={(e) => changeResolution(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-zinc-800 p-3 text-sm text-white outline-none focus:border-violet-500"
          >
            {resolutions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Pilih Server
          </label>
          <select
            value={selected}
            disabled={loading || streams.length === 0}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="w-full rounded-xl border border-white/10 bg-zinc-800 p-3 text-sm text-white outline-none focus:border-violet-500"
          >
            {streams.map((stream, index) => (
              <option key={stream.id} value={index}>
                {serverName(stream)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeStream && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
          <span>
            Server aktif: {serverName(activeStream)} · {activeStream.reso}
          </span>
          <a
            href={activeStream.link}
            target="_blank"
            rel="noreferrer"
            className="text-violet-400 hover:text-violet-300"
          >
            Buka sumber video ↗
          </a>
        </div>
      )}
    </div>
  );
}
