import FramerMotion from "@/components/common/FramerMotion";

export default function StatementSection() {
  return (
    <section className="py-28 bg-[#F8F5F2]">
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="font-playfair italic font-bold text-4xl md:text-5xl lg:text-6xl text-gray-900 leading-tight mb-8">
            A Future Where Every Space Tells a Story Worth Living.
          </h2>
          <div
            className="w-12 h-0.5 mx-auto mb-8"
            style={{ backgroundColor: "#d6ac60" }}
          />
          <p className="text-gray-600 text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
            We are building the definitive luxury interior platform for the
            Middle East and beyond — where technology, taste, and craftsmanship
            converge.
          </p>
        </FramerMotion>
      </div>
    </section>
  );
}
