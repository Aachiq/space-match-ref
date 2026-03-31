import Image from "next/image";
import FramerMotion from "@/components/common/FramerMotion";

export default function IntroSection() {
  return (
    <section className="py-24 bg-white">
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* LEFT — Large italic heading */}
          <FramerMotion
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="font-playfair italic font-bold text-4xl md:text-5xl lg:text-6xl text-gray-900 leading-tight">
              Where Elegance
              <br />
              Meets Precision.
            </h2>
          </FramerMotion>

          {/* RIGHT — Paragraph + decorative image */}
          <FramerMotion
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="flex flex-col gap-8"
          >
            <div>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-5">
                Spacematch was founded on a singular belief — that exceptional
                spaces require exceptional partnerships. We curate, we advise,
                we deliver.
              </p>
              <p className="text-gray-600 text-base md:text-lg leading-relaxed">
                From the first consultation to final installation, every detail
                reflects our commitment to uncompromising quality.
              </p>
            </div>

            <div className="relative w-full h-52 md:h-64 overflow-hidden">
              <Image
                src="https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=800&h=500"
                alt="Spacematch luxury furniture detail"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </FramerMotion>
        </div>
      </div>
    </section>
  );
}
