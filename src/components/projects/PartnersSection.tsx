import Image from "next/image";

const logos = [
  "/images/projects/partners/heveya.webp",
  "/images/projects/partners/Blossom_Home.webp",
  "/images/projects/partners/Mood.webp",
  "/images/projects/partners/Geometry_Home.avif",
  "/images/projects/partners/jjj.webp",
  "/images/projects/partners/maison_du_lys.webp",
  "/images/projects/partners/reciners.webp",
];

const repeated = [...logos, ...logos, ...logos, ...logos, ...logos];

export default function PartnersSection() {
  return (
    <section
      id="partners"
      className="pt-12 md:pt-16 pb-12 md:pb-20 bg-white border-t border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-6 mb-10 md:mb-14 text-center">
        <h2
          className="text-3xl md:text-4xl font-bold text-gray-900"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Our Partners
        </h2>
      </div>

      <div className="relative overflow-hidden">
        <div className="flex items-center projects-partners-track">
          {repeated.map((src, i) => (
            <div
              key={i}
              className="flex-shrink-0 flex items-center justify-center mx-5"
            >
              <div className="flex-shrink-0 flex items-center justify-center">
                <Image
                  src={src}
                  alt={`Partner ${(i % logos.length) + 1}`}
                  width={0}
                  height={0}
                  sizes="120px"
                  loading="lazy"
                  className="grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                  style={{ width: "auto", height: "60px", maxWidth: 120 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
