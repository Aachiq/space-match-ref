"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Product = {
  id: string;
  name: string;
  price: string;
  front_png: string;
};

const livingRoom: Product[] = [
  { id: "dc45a514-730f-4a0e-9d99-da4fb3555cbe", name: "ISCHIA", price: "24,020", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/dc45a514-730f-4a0e-9d99-da4fb3555cbe/front_png.jpg" },
  { id: "345d37b6-7394-41f5-be8f-7a9901e4a13d", name: "BOLOGNA", price: "8,785", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/345d37b6-7394-41f5-be8f-7a9901e4a13d/front_png.jpg" },
  { id: "01fee1e6-638e-4e72-8d0c-ac8639e0010c", name: "BOLOGNA", price: "11,920", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/01fee1e6-638e-4e72-8d0c-ac8639e0010c/front_png.jpg" },
  { id: "c55b0475-8837-42bf-8f87-4b3427709172", name: "FIRENZE", price: "37,555", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c55b0475-8837-42bf-8f87-4b3427709172/front_png.jpg" },
  { id: "bf9c66e1-3598-4dfd-bd11-8548b2b44fdc", name: "VENETIAN", price: "27,740", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/bf9c66e1-3598-4dfd-bd11-8548b2b44fdc/front_png.png" },
  { id: "3ed2f5f8-3c8f-44b6-8e92-69221e167e09", name: "SAPIENZA", price: "11,385", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/3ed2f5f8-3c8f-44b6-8e92-69221e167e09/front_png.jpg" },
  { id: "57487788-b3fa-4091-a941-5da60dd904bc", name: "CALATAFAMI", price: "23,735", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/57487788-b3fa-4091-a941-5da60dd904bc/front_png.jpg" },
  { id: "e74bb9a2-ffa9-4da4-acb7-44abd28eb030", name: "SETTEMBRE", price: "15,085", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/e74bb9a2-ffa9-4da4-acb7-44abd28eb030/front_png.webp" },
  { id: "7a72ef55-0676-4ced-a1e6-8487ee84b120", name: "SERENA", price: "34,755", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/7a72ef55-0676-4ced-a1e6-8487ee84b120/front_png.jpg" },
];

const bedroom: Product[] = [
  { id: "0a1be4a7-0601-46c3-904f-f91174be8415", name: "Heveya® Linen Pillow Cases - Natural", price: "190", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0a1be4a7-0601-46c3-904f-f91174be8415/front.jpg?v=1770617714091" },
  { id: "8c1f65e9-65a0-4b62-b15d-01b249450f7d", name: "Heveya® Linen Pillow Cases - White", price: "190", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/8c1f65e9-65a0-4b62-b15d-01b249450f7d/front.jpg?v=1770617880289" },
  { id: "0699fd82-299f-4649-ac34-e4b03fcff9b9", name: "Heveya® Linen Flat Sheet Set - Queen, Natural", price: "520", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0699fd82-299f-4649-ac34-e4b03fcff9b9/front.jpg?v=1770621449068" },
  { id: "0b912224-11c5-4f35-97c2-386796e12ab4", name: "Heveya® Linen Flat Sheet Set - Queen, White", price: "520", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0b912224-11c5-4f35-97c2-386796e12ab4/front.jpg?v=1770621410885" },
  { id: "8823dcba-35ed-4ad9-a162-968dc38d49f6", name: "Heveya® Linen Fitted Sheet - King, Natural", price: "620", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/8823dcba-35ed-4ad9-a162-968dc38d49f6/front.jpg?v=1770621857531" },
  { id: "94efec82-442f-4464-9a97-65f9b95721a2", name: "Heveya® Linen Fitted Sheet - Super King, Natural", price: "680", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/94efec82-442f-4464-9a97-65f9b95721a2/front.jpg?v=1770621961019" },
  { id: "3959693c-1ee3-4098-9f8d-e5d3f1d41718", name: "Heveya® Linen Fitted Sheet - Queen, Natural", price: "600", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/3959693c-1ee3-4098-9f8d-e5d3f1d41718/front.jpg?v=1770622045589" },
  { id: "e710f251-510d-441f-b0fb-93c9a8d6a9e1", name: "Heveya® Linen Fitted Sheet - King, White", price: "620", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/e710f251-510d-441f-b0fb-93c9a8d6a9e1/front.jpg?v=1770622162660" },
  { id: "5b58e649-f93c-4887-881d-89dfebe089c8", name: "Heveya® Linen Fitted Sheet - Super King, White", price: "680", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/5b58e649-f93c-4887-881d-89dfebe089c8/front.jpg?v=1770622244381" },
];

const diningRoom: Product[] = [
  { id: "dbb89999-382a-4e0a-b0ec-70feb59f4740", name: "MARCHE", price: "13,775", front_png: "https://blossomhome.ae/wp-content/uploads/2025/02/KT-8033.jpg" },
  { id: "c2332bb9-d967-455d-b176-8160b9953932", name: "AFFRESCO", price: "10,875", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c2332bb9-d967-455d-b176-8160b9953932/front.png?v=1762284126311" },
  { id: "9d59957f-a917-4f3d-9eae-e1061fada8da", name: "SELVA", price: "26,430", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/9d59957f-a917-4f3d-9eae-e1061fada8da/front.png?v=1762284268634" },
  { id: "20eb51e6-943b-434e-8334-d14dede798fc", name: "SELVA", price: "22,270", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/20eb51e6-943b-434e-8334-d14dede798fc/front_png.jpg" },
  { id: "11aed3eb-ef9a-45c4-bba6-881798405c74", name: "SELVA", price: "26,430", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/11aed3eb-ef9a-45c4-bba6-881798405c74/front_png.jpg" },
  { id: "04202192-eb56-4cd7-af2e-7219f5f3c77c", name: "SELVA", price: "14,615", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/04202192-eb56-4cd7-af2e-7219f5f3c77c/front_png.jpg" },
  { id: "69076ca4-2219-47de-b4f4-77117ae38e78", name: "MOSAICO", price: "23,785", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/69076ca4-2219-47de-b4f4-77117ae38e78/front_png.png" },
  { id: "eb2fa943-406d-412d-8d6a-0d42d84e441d", name: "ARDESIA", price: "12,765", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/eb2fa943-406d-412d-8d6a-0d42d84e441d/front_png.jpg" },
  { id: "07cb1c0b-b210-40a6-a119-45b8790541d0", name: "SMERALDO", price: "13,415", front_png: "https://blossomhome.ae/wp-content/uploads/2025/02/KT-6063.png" },
];

const office: Product[] = [
  { id: "fc1700cc-274c-4125-a27c-2bf90c65702e", name: "SPLENDORE", price: "3,575", front_png: "https://blossomhome.ae/wp-content/uploads/2024/11/IMG_9904-%E6%8B%B7%E8%B4%9D-scaled.jpg" },
  { id: "3a927755-a269-400f-8177-479d1752d660", name: "SCACCHI", price: "565", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/3a927755-a269-400f-8177-479d1752d660/front_png.jpg" },
  { id: "d26fa79e-99c4-4559-ba6f-31c52f22234c", name: "FIORINA", price: "995", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/d26fa79e-99c4-4559-ba6f-31c52f22234c/front.png?v=1762311017435" },
  { id: "8cd9a016-4a9e-4e03-978f-3a8fb8b409c3", name: "MELANIA", price: "695", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/8cd9a016-4a9e-4e03-978f-3a8fb8b409c3/front.png?v=1762311230389" },
  { id: "24830f28-94cd-413d-a2aa-57992e6ac7d3", name: "VIVIDIA", price: "925", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/24830f28-94cd-413d-a2aa-57992e6ac7d3/front.png?v=1762311441482" },
  { id: "caf00138-a009-4d09-96d8-c35bc2518838", name: "AMBRETTA", price: "910", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/caf00138-a009-4d09-96d8-c35bc2518838/front.png?v=1762312164083" },
  { id: "a92828ea-8778-4f9b-b39b-98d13021d992", name: "RIVIERA", price: "900", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/a92828ea-8778-4f9b-b39b-98d13021d992/front.png?v=1762312303901" },
  { id: "8e92736a-a544-4cc5-81b3-2e31fbfe581a", name: "ACCIORA", price: "210", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/8e92736a-a544-4cc5-81b3-2e31fbfe581a/front.png?v=1762319029562" },
  { id: "ab248c0c-0c27-4e16-8e18-814029d587fa", name: "Vluv Kapsul Sova Balance Stool", price: "795", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/70b080c9-8e7e-4ad1-807b-dfce563699a8/products/ab248c0c-0c27-4e16-8e18-814029d587fa/front.webp?v=1760688899434" },
];

const tabs = [
  { key: "living-room", label: "Living Room", products: livingRoom, href: "/category/living-room" },
  { key: "bedroom", label: "Bedroom", products: bedroom, href: "/category/bedroom" },
  { key: "dining-room", label: "Dining Room", products: diningRoom, href: "/category/dining-room" },
  { key: "office", label: "Office", products: office, href: "/category/office" },
];

const VISIBLE = 4;
const CARD_PCT = 100 / VISIBLE;

function InfiniteSlider({ products }: { products: Product[] }) {
  const total = products.length;
  const extended = [...products, ...products, ...products];
  const [pos, setPos] = useState(total);
  const [animate, setAnimate] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  const slide = useCallback((dir: 1 | -1) => {
    setAnimate(true);
    setPos((p) => p + dir);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const handleEnd = () => {
      if (pos >= total * 2) {
        setAnimate(false);
        setPos(pos - total);
      } else if (pos < total) {
        setAnimate(false);
        setPos(pos + total);
      }
    };

    el.addEventListener("transitionend", handleEnd);
    return () => el.removeEventListener("transitionend", handleEnd);
  }, [pos, total]);

  const offset = -(pos * CARD_PCT);

  return (
    <div className="relative w-full">
      <div className="overflow-hidden">
        <div
          ref={trackRef}
          className="flex"
          style={{
            transform: `translateX(${offset}%)`,
            transition: animate ? "transform 400ms ease-in-out" : "none",
          }}
        >
          {extended.map((product, i) => (
            <div
              key={`${product.id}-${i}`}
              className="flex-shrink-0 px-2"
              style={{ width: `${CARD_PCT}%` }}
            >
              <div className="group bg-white">
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-50">
                  <Image
                    src={product.front_png}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="25vw"
                  />
                </div>
                <div className="pt-4 pb-2">
                  <h3 className="font-medium text-gray-900 text-sm tracking-wide truncate uppercase">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-0.5">AED {product.price}</p>
                </div>
                <Link
                  href={`/product/${product.id}`}
                  className="block w-full text-center bg-gray-900 text-white text-xs font-medium py-2.5 uppercase tracking-widest border border-gray-900 hover:bg-white hover:text-gray-900 transition-all duration-200"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => slide(-1)}
        aria-label="Previous"
        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center z-10 bg-white/80 hover:bg-white transition-colors"
      >
        <ChevronLeft size={22} className="text-gray-800" strokeWidth={1.5} />
      </button>
      <button
        onClick={() => slide(1)}
        aria-label="Next"
        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center z-10 bg-white/80 hover:bg-white transition-colors"
      >
        <ChevronRight size={22} className="text-gray-800" strokeWidth={1.5} />
      </button>
    </div>
  );
}

export default function LuxuryFavorites() {
  const [activeTab, setActiveTab] = useState("living-room");
  const current = tabs.find((t) => t.key === activeTab)!;

  return (
    <section className="py-20 bg-white">
      <div className="container-custom mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900">
            Luxury Favorites
          </h2>
          <div className="flex flex-wrap gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 text-sm font-medium transition-all duration-200 border-b-2 ${
                  activeTab === tab.key
                    ? "border-[#d6ac60] text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <InfiniteSlider key={activeTab} products={current.products} />

      <div className="mt-12 text-center">
        <Link
          href={current.href}
          className="inline-block border border-[#d6ac60] text-gray-900 px-10 py-3 text-sm font-medium uppercase tracking-widest hover:bg-[#d6ac60] hover:text-white transition-all duration-300"
        >
          View All
        </Link>
      </div>
    </section>
  );
}
