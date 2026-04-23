
import { TransformedProduct } from "@/types/product.types";
import { Product } from "@/types";
import FramerMotion from "../common/FramerMotion";
import { MarqueeTrackRelatedRoom } from "./MarqueeTrackRelatedRoom";


export default function RelatedRoomTypeproducts({
  product,
  products,
}: {
  product: TransformedProduct;
  products: Product[];
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="bg-white overflow-hidden py-14">
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="mb-10 text-center"
        >
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d6ac60] mb-3">
            Room Inspiration
          </p>
          <h2 className="font-hatton text-3xl md:text-4xl text-gray-900 leading-tight">
            Complete Your Space
          </h2>
          <div className="mt-4 mx-auto w-12 h-px bg-[#d6ac60]" />
        </FramerMotion>

        <MarqueeTrackRelatedRoom products={products} sourceProductId={product.id} />
      </div>
    </section>
  );
}
