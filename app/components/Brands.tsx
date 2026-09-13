
const brands = [
  { name: "L'Oréal", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Loreal.png" },
  { name: "Garmin", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Garmin.png" },
  { name: "Air Up", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/air_up.png" },
  { name: "Revolut", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Revolut.png" },
  { name: "Emma Sleep", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Emma_sleep.png" },
  { name: "Netflix", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Netflix.png" },
  { name: "Spotify", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Spotify.png" },
  { name: "Google", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Google.png" },
  { name: "YouTube", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/YouTube.png" },
  { name: "Xbox", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Xbox.png" },
  { name: "Armani", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Armani_beauty.png" },
  { name: "Dyson", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Dyson.png" },
  { name: "HelloFresh", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/HelloFresh.png" },
  { name: "Jumbo", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Jumbo.png" },
  { name: "Shoeby", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Shoeby.png" },
  { name: "Nord VPN", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Nord_VPN.png" },
  { name: "Garnier", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Garnier.png" },
  { name: "Nivea", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/nivea.png" },
  { name: "RTL", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/RTL.png" },
  { name: "Talpa", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Talpa_Network.png" },
  { name: "Universal", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Universal.png" },
  { name: "EA Sports", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/EA_sports.png" },
  { name: "Aldi", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Aldi.png" },
  { name: "Podimo", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Podimo.png" },
  { name: "Parfumado", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Parfumado.png" },
  { name: "Upfront", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Upfront.png" },
  { name: "Chromebook", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Chromebook.png" },
  { name: "LRP", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/LRP.png" },
  { name: "Kinderpostzegels", logo: "https://pub-0a2268ca13214dd581503b40f591998c.r2.dev/logos/Kinderpostzegels.png" },
];

export default function Brands() {
  const doubled = [...brands, ...brands];

  return (
    <section className="py-16 bg-dark-900 border-t border-dark-700">
      <div className="max-w-7xl mx-auto px-6 md:px-12 mb-8">
        <span className="text-[10px] tracking-widest uppercase text-taupe-500" style={{ fontFamily: "var(--font-sans)" }}>
          Brands we&apos;ve worked with
        </span>
      </div>

      <div className="overflow-hidden" style={{ WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)" }}>
        <div className="flex animate-marquee items-center" style={{ width: "max-content" }}>
          {doubled.map((brand, i) => (
            <div key={i} className="flex items-center flex-shrink-0 px-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brand.logo}
                alt={brand.name}
                style={{
                  objectFit: "contain",
                  filter: "brightness(0) invert(1)",
                  opacity: 0.3,
                  height: "28px",
                  width: "90px",
                  flexShrink: 0,
                }}
              />
              <span className="text-taupe-600 text-xs ml-8">·</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
