"use client";
import Image from "next/image";
import { trackEvent } from "@/lib/analytics";

const logos = [
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/heveya.avif",
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/Blossom_Home.svg",
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/Mood.avif",
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/Geometry_Home.avif",
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/jjj.png",
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/maison_du_lys.webp",
  "https://marahb-media.s3.us-east-1.amazonaws.com/sm_partner_brands/reciners.png",
];

const repeated = [...logos, ...logos, ...logos, ...logos, ...logos];

export default function PartnersMarquee() {
  return (
    <section className="pt-8 md:pt-12 pb-10 md:pb-20 bg-white border-t border-gray-100">
      <div className="container-custom mb-6 md:mb-12 text-center">
        <h2 className="font-playfair text-3xl md:text-5xl font-semibold text-gray-900">
          Our Partners
        </h2>
      </div>

      <div className="relative overflow-hidden">
        <div
          className="flex items-center"
          style={{
            animation: "partners-logo-scroll 18s linear infinite",
            width: "max-content",
          }}
        >
          {repeated.map((src, i) => {
            const partnerIndex = i % logos.length;
            return (
              <button
                key={i}
                type="button"
                onClick={() =>
                  trackEvent("partner_logo_clicked", {
                    partner_name: `partner_${partnerIndex + 1}`,
                    partner_url: src,
                  })
                }
                className="flex-shrink-0 h-22 flex items-center px-8 cursor-pointer"
              >
                <Image
                  src={src}
                  alt={`Partner ${partnerIndex + 1}`}
                  width={120}
                  height={80}
                  loading="lazy"
                  className="object-contain grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
