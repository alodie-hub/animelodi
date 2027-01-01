import Link from "next/link";
import { Suspense } from "react";

type Anime = {
id: number;
title: {
romaji: string;
english: string | null;
};
coverImage: {
large: string;
};
status: string | null;
averageScore: number | null;
};

async function searchAnime(query: string): Promise<Anime[]> {
try {
const res = await fetch("https://graphql.anilist.co", {
method: "POST",
headers: {
"Content-Type": "application/json",
Accept: "application/json",
},
body: JSON.stringify({
query: "query ($search: String!) { Page(page: 1, perPage: 20) { media(search: $search, type: ANIME, isAdult: false) { id title { romaji english } coverImage { large } status averageScore } } }",
variables: { search: query },
}),
next: { revalidate: 300 },
});

if (!res.ok) return [];

const json = await res.json();
return json.data?.Page?.media ?? [];

} catch {
return [];
}
}

async function SearchContent({
searchParams,
}: {
searchParams: Promise<{ q?: string }>;
}) {
const { q = "" } = await searchParams;
const query = q.trim();
const anime = query ? await searchAnime(query) : [];

return (
<main className="min-h-screen bg-[#101014] p-4 text-white">
<header className="mb-6">
<Link href="/" className="text-3xl font-bold text-violet-500">
ANIMELODI
</Link>
<p className="text-sm text-zinc-400">Cari anime favoritmu</p>
</header>

  <form action="/search" method="GET" className="mb-6 flex gap-2">
    <input
      type="search"
      name="q"
      defaultValue={query}
      placeholder="Masukkan judul anime..."
      className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-900 p-3 outline-none"
    />
    <button type="submit" className="rounded-lg bg-violet-600 px-5">
      Cari
    </button>
  </form>

  <h2 className="mb-4 text-xl font-bold">
    {query ? `Hasil pencarian: ${query}` : "Pencarian Anime"}
  </h2>

  {query && anime.length === 0 && (
    <p className="text-zinc-400">
      Anime tidak ditemukan atau API sedang bermasalah.
    </p>
  )}

  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
    {anime.map((item) => (
      <Link key={item.id} href={`/anime/${item.id}`} prefetch={false}>
        <div className="aspect-[3/4] overflow-hidden rounded-lg bg-zinc-900">
          <img
            src={item.coverImage.large}
            alt={item.title.romaji}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
        <h3 className="mt-2 line-clamp-2 text-sm font-medium">
          {item.title.english || item.title.romaji}
        </h3>
        <p className="mt-1 text-xs text-zinc-500">
          {item.status || "Anime"}
          {item.averageScore
            ? ` · ★ ${(item.averageScore / 10).toFixed(1)}`
            : ""}
        </p>
      </Link>
    ))}
  </div>

  <Link href="/" className="mt-8 inline-block text-violet-400">
    ← Kembali ke Beranda
  </Link>
</main>

);
}

export default function SearchPage({
searchParams,
}: {
searchParams: Promise<{ q?: string }>;
}) {
return (
<Suspense
fallback={
<main className="min-h-screen bg-[#101014] p-10 text-center text-white">
Memuat pencarian...
</main>
}
>
<SearchContent searchParams={searchParams} />
</Suspense>
);
}
