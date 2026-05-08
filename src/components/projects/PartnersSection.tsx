"use client";

import Image from "next/image";

const logos = [
  "https://marahb-media.s3.us-east-1.amazonaws.com/virtual-stores/2292dd22-0ebd-4849-bb19-200ccbb93739/heveya_logo_1771855055420.png",
  "https://marahb-media.s3.us-east-1.amazonaws.com/virtual-stores/e6d311c7-16a3-4e90-8e47-f920805b4303/logo_1763644100388.svg",
  "https://marahb-media.s3.us-east-1.amazonaws.com/virtual-stores/8760e486-7a70-42e6-9656-6c2fc403bb4f/image_from_ios__1__1764068907826.jpg",
  "https://marahb-media.s3.us-east-1.amazonaws.com/virtual-stores/df01a164-fd54-4b53-90a3-65977e05f25c/geometry_logo__1763644333570.png",
];

const repeated = [...logos, ...logos, ...logos, ...logos, ...logos];

export default function PartnersSection() {
  return (
    <section id="partners" className="pt-12 md:pt-16 pb-12 md:pb-20 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6 mb-10 md:mb-14 text-center">
        <h2
          className="text-3xl md:text-4xl font-bold text-gray-900"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Our Partners
        </h2>
      </div>

      <div className="relative overflow-hidden">
        <div
          className="flex items-center"
          style={{
            animation: "partners-logo-scroll 22s linear infinite",
            width: "max-content",
          }}
        >
          {repeated.map((src, i) => (
            <div key={i} className="flex-shrink-0 flex items-center justify-center mx-5">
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
