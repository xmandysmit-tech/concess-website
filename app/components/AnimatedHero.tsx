"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const words = ["Campagnes", "die", "mensen", "onthouden."];

type Polaroid = { src: string; rot: number; top: string; left: string; mobileHidden?: boolean };

const polaroids: Polaroid[] = [
  // Rij 1 — zichtbaar op mobile + desktop
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/studio/De-bennies-concess.jpg",                        rot: -8,  top: "-5%",  left: "-2%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/studio/Vrouwmishow_Concess.png",                       rot:  5,  top: "-7%",  left: "14%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/de-bennies/air-up/cover.png",             rot: -3,  top: "-6%",  left: "30%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/creators/Myron_banner.png",                            rot:  7,  top: "-7%",  left: "47%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/vrouwmibo/subway.png",        rot: -5,  top: "-5%",  left: "63%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/enzo/402-automotive.png",  rot:  4,  top: "-6%",  left: "80%" },
  // Rij 2 — zichtbaar op mobile + desktop
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/creators/enzo_banner.png",                             rot:  9,  top: "17%",  left: "-3%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/myron/bookbeat.png",             rot: -5,  top: "15%",  left: "13%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/myron/snuggs.png",               rot:  3,  top: "18%",  left: "29%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/studio/Vrouwmibo-concess-1024x756.jpg",                rot: -7,  top: "14%",  left: "46%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/noel/milka.mp4",                        rot:  6,  top: "17%",  left: "63%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/enzo/log.png",                    rot: -4,  top: "15%",  left: "80%" },
  // Rij 3 — zichtbaar op mobile + desktop
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/chahid/verraders.png",                  rot: -6,  top: "37%",  left: "-2%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/myron/robijn.mp4",             rot:  4,  top: "35%",  left: "14%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/studio/Tantoe-Muzikaal-thumbnail-concess.jpg",         rot: -2,  top: "38%",  left: "30%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/chahid/xbox.mp4",                       rot:  8,  top: "35%",  left: "47%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/studio/Thumbnail-StukTV.jpg",                          rot: -5,  top: "37%",  left: "63%" },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/enzo/bristol.mp4",           rot:  3,  top: "36%",  left: "80%" },
  // Rij 4 — alleen desktop
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/dylan/shoeby-post.png",                      rot: -9,  top: "57%",  left: "-2%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/vrouwmibo/zusje.jpg",         rot:  6,  top: "55%",  left: "14%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/chahid/revolut.png",                    rot: -3,  top: "58%",  left: "30%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/chahid/emma-sleep.png",                 rot:  7,  top: "55%",  left: "47%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/dylan/vanreusel.png",           rot: -5,  top: "57%",  left: "63%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/chahid/jachtseizoen.png",       rot:  4,  top: "56%",  left: "80%",  mobileHidden: true },
  // Rij 5 — alleen desktop
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/vrouwmibo/eotb.png",          rot: -7,  top: "77%",  left: "-2%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/dylan/pokemon.jpg",             rot:  5,  top: "75%",  left: "14%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/nesim/bodyfit.mp4",                    rot: -2,  top: "78%",  left: "30%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/randy/loreal.png",                      rot:  9,  top: "75%",  left: "47%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/dylan/veilig-op-weg.png",       rot: -4,  top: "77%",  left: "63%",  mobileHidden: true },
  { src: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/images/partnerships/enzo/enzo-active-pixel.png",            rot:  3,  top: "76%",  left: "80%",  mobileHidden: true },
];

export default function AnimatedHero() {
  const [visible, setVisible] = useState<boolean[]>(words.map(() => false));
  const [btnsVisible, setBtnsVisible] = useState(false);
  const [polaroidsVisible, setPolaroidsVisible] = useState(false);

  useEffect(() => {
    words.forEach((_, i) => {
      setTimeout(() => {
        setVisible((prev) => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, 200 + i * 120);
    });
    setTimeout(() => setBtnsVisible(true), 1100);
    setTimeout(() => setPolaroidsVisible(true), 100);
  }, []);

  return (
    <section className="relative h-[75vh] md:h-screen min-h-[560px] flex flex-col justify-end overflow-hidden">
      {/* Dark base */}
      <div className="absolute inset-0 bg-dark-900" />

      {/* Polaroid collage background */}
      <div className="absolute inset-0 overflow-hidden">
        {polaroids.map((p, i) => (
          <div
            key={i}
            className={`absolute transition-all duration-1000${p.mobileHidden ? " hidden md:block" : ""}`}
            style={{
              top: p.top,
              left: p.left,
              transform: `rotate(${p.rot}deg) translateY(${polaroidsVisible ? 0 : 30}px)`,
              opacity: polaroidsVisible ? 1 : 0,
              transitionDelay: `${i * 60}ms`,
              width: "220px",
              background: "#f2ede6",
              padding: "9px 9px 32px 9px",
              boxShadow: "0 12px 32px rgba(0,0,0,0.5), 0 3px 8px rgba(0,0,0,0.3)",
              zIndex: i % 3,
            }}
          >
            <div style={{ width: "100%", height: "165px", overflow: "hidden", background: "#2a2724" }}>
              {p.src.endsWith(".mp4") ? (
                <video
                  src={p.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }}
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={p.src}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Dark overlay — zIndex 10 to sit above all polaroids (max zIndex 2) */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "rgba(20,18,16,0.82)", zIndex: 10 }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to bottom, transparent 30%, rgba(20,18,16,0.95) 75%, rgba(20,18,16,1) 100%)", zIndex: 10 }} />
      <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to right, rgba(20,18,16,0.75) 0%, transparent 55%)", zIndex: 10 }} />

      {/* Main headline */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pb-20 w-full">
        <div className="max-w-2xl">
          <h1
            className="text-white mb-6 flex flex-wrap gap-x-3"
            style={{
              fontFamily: "'DM Serif Display', Georgia, serif",
              fontSize: "clamp(2.4rem, 7vw, 7.5rem)",
              lineHeight: "0.95",
            }}
          >
            {words.map((word, i) => (
              <span
                key={i}
                className="inline-block transition-all duration-700"
                style={{
                  opacity: visible[i] ? 1 : 0,
                  transform: visible[i] ? "translateY(0)" : "translateY(32px)",
                  fontStyle: word === "mensen" ? "italic" : "normal",
                }}
              >
                {word}
              </span>
            ))}
          </h1>

          <div
            className="flex items-center gap-4 transition-all duration-700"
            style={{ opacity: btnsVisible ? 1 : 0, transform: btnsVisible ? "translateY(0)" : "translateY(16px)" }}
          >
            <a
              href="#werk"
              className="inline-flex items-center gap-3 bg-linen-200 text-dark-900 px-6 py-3.5 rounded-full text-xs tracking-widest uppercase transition-all duration-300 hover:bg-white"
            >
              Bekijk ons werk <span className="text-base">→</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-3 border border-linen-300/30 text-linen-200 px-6 py-3.5 rounded-full text-xs tracking-widest uppercase transition-all duration-300 hover:border-linen-300/70"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        className="absolute bottom-8 left-8 md:left-12 flex items-center gap-3 text-linen-300/30 transition-all duration-700"
        style={{ opacity: btnsVisible ? 1 : 0 }}
      >
        <div className="w-5 h-8 border border-linen-300/20 rounded-full flex justify-center pt-1.5">
          <div className="w-0.5 h-2 bg-linen-300/40 rounded-full animate-bounce" />
        </div>
        <span className="text-[10px] tracking-widest uppercase">Scroll</span>
      </div>
    </section>
  );
}
