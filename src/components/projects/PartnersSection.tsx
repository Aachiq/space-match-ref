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
    <section id="partners" className="pt-8 md:pt-12 pb-10 md:pb-20 bg-white border-t border-gray-100">
      <div className="container-custom mb-6 md:mb-12 text-center">
        <h2 className="font-playfair text-3xl md:text-5xl font-semibold text-gray-900">
          Our Partners
        </h2>
      </div>

      <div className="relative overflow-hidden">
        <div className="flex items-center projects-partners-track">
          {repeated.map((src, i) => (
            <div key={i} className="flex-shrink-0 h-22 flex items-center px-8">
              <Image
                src={src}
                alt={`Partner ${(i % logos.length) + 1}`}
                width={120}
                height={80}
                loading="lazy"
                className="object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
