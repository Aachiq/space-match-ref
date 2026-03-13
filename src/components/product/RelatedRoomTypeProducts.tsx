"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import HomeWishlistButton from "../home/HomeWishlistButton";
import { motion } from "framer-motion";
import { TransformedProduct } from "@/types/product.types";

type Product = {
    id: string;
    name: string;
    price: string;
    originalPrice?: string;
    discount?: number;
    front_png: string;
};

const productsByRoomType: { [key: string]: Product[] } = {
    "living room": [
        {
            id: "0001df8a-314e-4f8e-8655-c182ee2d3a77",
            name: "ISCHIA",
            price: "24,020",
            originalPrice: "28,500",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/dc45a514-730f-4a0e-9d99-da4fb3555cbe/front_png.jpg",
        },
        {
            id: "0002a33b-5f1f-4291-9c49-033164bcc1aa",
            name: "BOLOGNA",
            price: "8,785",
            originalPrice: "10,200",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/345d37b6-7394-41f5-be8f-7a9901e4a13d/front_png.jpg",
        },
        {
            id: "000e6d7e-47f5-4022-b75c-d43c950cb1c5",
            name: "BOLOGNA",
            price: "11,920",
            originalPrice: "13,500",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/01fee1e6-638e-4e72-8d0c-ac8639e0010c/front_png.jpg",
        },
        {
            id: "002ec0a6-041f-4f89-a1fc-71484d1bd2f4",
            name: "FIRENZE",
            price: "37,555",
            originalPrice: "44,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c55b0475-8837-42bf-8f87-4b3427709172/front_png.jpg",
        },
        {
            id: "00349c74-3e3a-4554-8a33-5608aa808a00",
            name: "VENETIAN",
            price: "27,740",
            originalPrice: "32,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/bf9c66e1-3598-4dfd-bd11-8548b2b44fdc/front_png.png",
        },
        {
            id: "00484ca6-2f7a-4bc7-afd9-4cd13d15258a",
            name: "SAPIENZA",
            price: "11,385",
            originalPrice: "13,800",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/3ed2f5f8-3c8f-44b6-8e92-69221e167e09/front_png.jpg",
        },
        {
            id: "005797a3-0a9b-4b36-8a23-6df50756d43b",
            name: "CALATAFAMI",
            price: "23,735",
            originalPrice: "27,500",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/57487788-b3fa-4091-a941-5da60dd904bc/front_png.jpg",
        },
        {
            id: "0062cc23-baae-4dce-a6f5-77bc68afcd5b",
            name: "SETTEMBRE",
            price: "15,085",
            originalPrice: "17,500",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/e74bb9a2-ffa9-4da4-acb7-44abd28eb030/front_png.webp",
        },
        {
            id: "009eeb46-981c-4df5-96f7-d9e15bb7a41e",
            name: "SERENA",
            price: "34,755",
            originalPrice: "40,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/7a72ef55-0676-4ced-a1e6-8487ee84b120/front_png.jpg",
        },
    ],

    bedroom: [
        {
            id: "0a1be4a7-0601-46c3-904f-f91174be8415",
            name: "Heveya® Linen Pillow Cases - Natural",
            price: "190",
            originalPrice: "230",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0a1be4a7-0601-46c3-904f-f91174be8415/front.jpg?v=1770617714091",
        },
        {
            id: "8c1f65e9-65a0-4b62-b15d-01b249450f7d",
            name: "Heveya® Linen Pillow Cases - White",
            price: "190",
            originalPrice: "225",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/8c1f65e9-65a0-4b62-b15d-01b249450f7d/front.jpg?v=1770617880289",
        },
        {
            id: "0699fd82-299f-4649-ac34-e4b03fcff9b9",
            name: "Heveya® Linen Flat Sheet Set - Queen, Natural",
            price: "520",
            originalPrice: "620",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0699fd82-299f-4649-ac34-e4b03fcff9b9/front.jpg?v=1770621449068",
        },
        {
            id: "0b912224-11c5-4f35-97c2-386796e12ab4",
            name: "Heveya® Linen Flat Sheet Set - Queen, White",
            price: "520",
            originalPrice: "600",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0b912224-11c5-4f35-97c2-386796e12ab4/front.jpg?v=1770621410885",
        },
        {
            id: "8823dcba-35ed-4ad9-a162-968dc38d49f6",
            name: "Heveya® Linen Fitted Sheet - King, Natural",
            price: "620",
            originalPrice: "750",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/8823dcba-35ed-4ad9-a162-968dc38d49f6/front.jpg?v=1770621857531",
        },
        {
            id: "94efec82-442f-4464-9a97-65f9b95721a2",
            name: "Heveya® Linen Fitted Sheet - Super King, Natural",
            price: "680",
            originalPrice: "820",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/94efec82-442f-4464-9a97-65f9b95721a2/front.jpg?v=1770621961019",
        },
        {
            id: "3959693c-1ee3-4098-9f8d-e5d3f1d41718",
            name: "Heveya® Linen Fitted Sheet - Queen, Natural",
            price: "600",
            originalPrice: "720",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/3959693c-1ee3-4098-9f8d-e5d3f1d41718/front.jpg?v=1770622045589",
        },
        {
            id: "e710f251-510d-441f-b0fb-93c9a8d6a9e1",
            name: "Heveya® Linen Fitted Sheet - King, White",
            price: "620",
            originalPrice: "750",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/e710f251-510d-441f-b0fb-93c9a8d6a9e1/front.jpg?v=1770622162660",
        },
        {
            id: "5b58e649-f93c-4887-881d-89dfebe089c8",
            name: "Heveya® Linen Fitted Sheet - Super King, White",
            price: "680",
            originalPrice: "800",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/5b58e649-f93c-4887-881d-89dfebe089c8/front.jpg?v=1770622244381",
        },
    ],

    "dining room": [
        {
            id: "dbb89999-382a-4e0a-b0ec-70feb59f4740",
            name: "MARCHE",
            price: "13,775",
            originalPrice: "16,500",
            front_png:
                "https://blossomhome.ae/wp-content/uploads/2025/02/KT-8033.jpg",
        },
        {
            id: "c2332bb9-d967-455d-b176-8160b9953932",
            name: "AFFRESCO",
            price: "10,875",
            originalPrice: "12,800",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c2332bb9-d967-455d-b176-8160b9953932/front.png?v=1762284126311",
        },
        {
            id: "9d59957f-a917-4f3d-9eae-e1061fada8da",
            name: "SELVA",
            price: "26,430",
            originalPrice: "31,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/9d59957f-a917-4f3d-9eae-e1061fada8da/front.png?v=1762284268634",
        },
        {
            id: "20eb51e6-943b-434e-8334-d14dede798fc",
            name: "SELVA",
            price: "22,270",
            originalPrice: "26,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/20eb51e6-943b-434e-8334-d14dede798fc/front_png.jpg",
        },
        {
            id: "11aed3eb-ef9a-45c4-bba6-881798405c74",
            name: "SELVA",
            price: "26,430",
            originalPrice: "30,500",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/11aed3eb-ef9a-45c4-bba6-881798405c74/front_png.jpg",
        },
        {
            id: "04202192-eb56-4cd7-af2e-7219f5f3c77c",
            name: "SELVA",
            price: "14,615",
            originalPrice: "17,200",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/04202192-eb56-4cd7-af2e-7219f5f3c77c/front_png.jpg",
        },
        {
            id: "69076ca4-2219-47de-b4f4-77117ae38e78",
            name: "MOSAICO",
            price: "23,785",
            originalPrice: "28,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/69076ca4-2219-47de-b4f4-77117ae38e78/front_png.png",
        },
        {
            id: "eb2fa943-406d-412d-8d6a-0d42d84e441d",
            name: "ARDESIA",
            price: "12,765",
            originalPrice: "15,000",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/eb2fa943-406d-412d-8d6a-0d42d84e441d/front_png.jpg",
        },
        {
            id: "07cb1c0b-b210-40a6-a119-45b8790541d0",
            name: "SMERALDO",
            price: "13,415",
            originalPrice: "15,800",
            front_png:
                "https://blossomhome.ae/wp-content/uploads/2025/02/KT-6063.png",
        },
    ],

    office: [
        {
            id: "fc1700cc-274c-4125-a27c-2bf90c65702e",
            name: "SPLENDORE",
            price: "3,575",
            originalPrice: "4,200",
            front_png:
                "https://blossomhome.ae/wp-content/uploads/2024/11/IMG_9904-%E6%8B%B7%E8%B4%9D-scaled.jpg",
        },
        {
            id: "3a927755-a269-400f-8177-479d1752d660",
            name: "SCACCHI",
            price: "565",
            originalPrice: "680",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/3a927755-a269-400f-8177-479d1752d660/front_png.jpg",
        },
        {
            id: "d26fa79e-99c4-4559-ba6f-31c52f22234c",
            name: "FIORINA",
            price: "995",
            originalPrice: "1,200",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/d26fa79e-99c4-4559-ba6f-31c52f22234c/front.png?v=1762311017435",
        },
        {
            id: "8cd9a016-4a9e-4e03-978f-3a8fb8b409c3",
            name: "MELANIA",
            price: "695",
            originalPrice: "850",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/8cd9a016-4a9e-4e03-978f-3a8fb8b409c3/front.png?v=1762311230389",
        },
        {
            id: "24830f28-94cd-413d-a2aa-57992e6ac7d3",
            name: "VIVIDIA",
            price: "925",
            originalPrice: "1,100",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/24830f28-94cd-413d-a2aa-57992e6ac7d3/front.png?v=1762311441482",
        },
        {
            id: "caf00138-a009-4d09-96d8-c35bc2518838",
            name: "AMBRETTA",
            price: "910",
            originalPrice: "1,080",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/caf00138-a009-4d09-96d8-c35bc2518838/front.png?v=1762312164083",
        },
        {
            id: "a92828ea-8778-4f9b-b39b-98d13021d992",
            name: "RIVIERA",
            price: "900",
            originalPrice: "1,060",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/a92828ea-8778-4f9b-b39b-98d13021d992/front.png?v=1762312303901",
        },
        {
            id: "8e92736a-a544-4cc5-81b3-2e31fbfe581a",
            name: "ACCIORA",
            price: "210",
            originalPrice: "255",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/8e92736a-a544-4cc5-81b3-2e31fbfe581a/front.png?v=1762319029562",
        },
        {
            id: "ab248c0c-0c27-4e16-8e18-814029d587fa",
            name: "Vluv Kapsul Sova Balance Stool",
            price: "795",
            originalPrice: "950",
            front_png:
                "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/70b080c9-8e7e-4ad1-807b-dfce563699a8/products/ab248c0c-0c27-4e16-8e18-814029d587fa/front.webp?v=1760688899434",
        },
    ],
};

function MarqueeTrack({ products = [] }: { products?: Product[] }) {
    const doubled = [...products, ...products];
    const trackRef = useRef<HTMLDivElement>(null);

    const CARD_WIDTH = 300;
    const GAP = 20;
    const STEP = CARD_WIDTH + GAP;

    const slide = (dir: number) => {
        const el = trackRef.current;
        if (!el) return;
        el.scrollBy({ left: dir * STEP, behavior: "smooth" });
    };

    return (
        <div className="relative">
            <div
                ref={trackRef}
                className="flex gap-5 overflow-hidden whitespace-nowrap"
            >
                {doubled.map((product, i) => (
                    <div
                        key={`${product.id}-${i}`}
                        className="w-[260px] md:w-[300px] flex-shrink-0 group"
                    >
                        <div className="flex flex-col items-center">
                            <div className="relative w-full aspect-[4/3] overflow-hidden bg-white shadow-sm transition-shadow duration-300 group-hover:shadow-md">
                                <HomeWishlistButton
                                    product={{
                                        id: product.id,
                                        name: product.name,
                                        price: product.price,
                                        image: product.front_png,
                                    }}
                                />

                                <Image
                                    src={product.front_png}
                                    alt={product.name}
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 640px) 260px, 300px"
                                />
                            </div>

                            <div className="pt-4 pb-3 text-center w-full">
                                <h3 className="font-medium text-gray-900 text-[11px] tracking-widest uppercase truncate">
                                    {product.name}
                                </h3>

                                <div className="flex items-center justify-center gap-2 mt-1.5">
                                    <p className="text-sm text-gray-800 font-semibold flex items-center gap-1">
                                        <img src="/ed.png" className="w-[1em] h-[1em] inline-block align-middle" alt="" />
                                        {product.price}
                                    </p>
                                    {product.originalPrice && (
                                        <p className="text-xs text-gray-400 line-through flex items-center gap-0.5">
                                            <img src="/ed.png" className="w-[0.9em] h-[0.9em] inline-block align-middle opacity-50" alt="" />
                                            {product.originalPrice}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <Link
                                href={`/product/${product.id}`}
                                className="inline-block px-6 py-2.5 text-[10px] font-semibold uppercase tracking-widest bg-gray-900 text-white border border-gray-900 hover:bg-white hover:text-gray-900 transition-all duration-200"
                            >
                                View Product
                            </Link>
                        </div>
                    </div>
                ))}
            </div>

            {/* arrows */}
            <button
                onClick={() => slide(-1)}
                aria-label="Previous"
                className="absolute left-2 top-[42%] -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-[#d6ac60] hover:text-[#d6ac60] transition-colors duration-200 z-10 shadow-sm"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    className="w-4 h-4"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 19.5L8.25 12l7.5-7.5"
                    />
                </svg>
            </button>

            <button
                onClick={() => slide(1)}
                aria-label="Next"
                className="absolute right-2 top-[42%] -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-white border border-gray-200 hover:border-[#d6ac60] hover:text-[#d6ac60] transition-colors duration-200 z-10 shadow-sm"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    className="w-4 h-4"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                </svg>
            </button>
        </div>
    );
}

export default function RelatedRoomTypeproducts({
    product,
}: {
    product: TransformedProduct;
}) {
    if (!product?.roomType) return null;

    const products = productsByRoomType[product.roomType];

    if (!products?.length) return null;

    return (
        <section className="bg-white overflow-hidden py-14">
            <div className="container-custom">
                <motion.div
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
                </motion.div>

                <MarqueeTrack products={products} />
            </div>
        </section>
    );
}
