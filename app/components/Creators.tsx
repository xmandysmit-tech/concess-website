"use client";
import Link from "next/link";
import { useState } from "react";
import Image from "next/image";

const creators = [
  {
    name: "Enzo Knol",
    followers: "7,9M+ Followers",
    platforms: ["YouTube", "Instagram", "TikTok", "Snapchat"],
    img: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/creators/enzo_knol.jpg",
  },
  {
    name: "Myron Koops",
    followers: "2,1M+ Followers",
    platforms: ["YouTube", "Instagram", "TikTok", "Snapchat"],
    img: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/creators/myron_koops.jpg",
  },
  {
    name: "De Bennies",
    followers: "373K+ Followers",
    platforms: ["Instagram", "TikTok", "Podimo", "Spotify"],
    img: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/creators/de_bennies.jpg",
  },
];

export default function Creators() {
  return (
    <section className="py-14 md:py-24 bg-dark-900">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between mb-10">
          <span className="text-[10px] tracking-widest2 uppercase text-taupe-500">
            Creators
          </span>
          <Link
            href="/creators"
            className="flex items-center gap-2 text-xs tracking-wider uppercase text-linen-400 hover:text-linen-200 transition-colors"
          >
            Meer over de creators <span className="text-base">→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {creators.map((c) => (
            <CreatorCard key={c.name} creator={c} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CreatorCard({ creator }: { creator: (typeof creators)[0] }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href={`/creators#${creator.name.toLowerCase().replace(/\s/g, "-")}`}
      className="relative overflow-hidden rounded-2xl cursor-pointer min-h-[320px] flex flex-col justify-end p-7 group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className={`absolute inset-0 transition-transform duration-700 ${hovered ? "scale-105" : "scale-100"}`}>
        <Image
          src={creator.img}
          alt={creator.name}
          fill
          style={{ objectFit: "cover", objectPosition: "center top" }}
        />
      </div>
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.80) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)" }} />

      <div className="relative z-10">
        <p
          className="text-white text-2xl font-serif mb-1"
          style={{ fontFamily: "'DM Serif Display', Georgia, serif" }}
        >
          {creator.name}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {creator.platforms.map((p) => (
            <span
              key={p}
              className="text-[9px] tracking-wider uppercase border border-linen-300/20 text-linen-300/60 px-2 py-0.5 rounded-full"
            >
              {p}
            </span>
          ))}
        </div>
      </div>

      <div
        className={`absolute right-5 bottom-5 w-8 h-8 rounded-full border border-white/30 flex items-center justify-center transition-all duration-300 ${
          hovered ? "bg-white/20 border-white/60" : ""
        }`}
      >
        <span className="text-white text-sm">→</span>
      </div>
    </Link>
  );
}
