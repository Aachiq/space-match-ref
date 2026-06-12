import FramerMotion from "@/components/common/FramerMotion";

export default function StatementSection() {
  return (
    <section className="py-8 md:py-12 bg-[#F8F5F2]">
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="font-playfair italic font-semibold text-3xl md:text-4xl text-gray-900 leading-tight mb-6">
            A Future Where Every Space Tells a Story Worth Living.
          </h2>
          <div
            className="w-12 h-0.5 mx-auto mb-6"
            style={{ backgroundColor: "#d6ac60" }}
          />
          <p className="text-gray-500 text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
            We are building the definitive luxury interior platform for the Middle East and beyond, where technology, taste, and craftsmanship converge.
          </p>
        </FramerMotion>
      </div>
    </section>
  );
}
