import FramerMotion from "@/components/common/FramerMotion";

export default function ValuesSection() {
  return (
    <section className="py-8 md:py-12 bg-white">
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto"
        >
          <h2 className="font-playfair font-semibold text-3xl md:text-4xl text-gray-900 mb-4">
            Precision. Elegance. Trust.
          </h2>
          <div
            className="w-12 h-0.5 mx-auto mb-6"
            style={{ backgroundColor: "#d6ac60" }}
          />
          <p className="text-gray-500 text-sm md:text-base leading-relaxed">
            These are not aspirations. They are the standards by which we
            measure every decision, every partnership, every space.
          </p>

          <FramerMotion
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-10 flex items-center justify-center"
          >
            <span style={{ color: "#d6ac60" }}>
              <svg width="32" height="12" viewBox="0 0 32 12" fill="none">
                <circle cx="4" cy="6" r="3.5" stroke="currentColor" />
                <line
                  x1="7.5"
                  y1="6"
                  x2="24.5"
                  y2="6"
                  stroke="currentColor"
                  strokeWidth="0.75"
                />
                <circle cx="28" cy="6" r="3.5" stroke="currentColor" />
              </svg>
            </span>
          </FramerMotion>
        </FramerMotion>
      </div>
    </section>
  );
}
