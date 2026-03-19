"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import HomeWishlistButton from "../home/HomeWishlistButton";
import { motion } from "framer-motion";
import { TransformedProduct } from "@/types/product.types";
import {
    getAllProductsByRoomTypeService,
    getRelatedProductsService,
    IProductsByRoomTypeDTOResponse,
    IRelatedProductsDTOResponse,
} from "@/services/product.service";
import { kebab } from "@/utils/helpers";
import { Product } from "@/types";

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
                                        <img
                                            src="/ed.png"
                                            className="w-[1em] h-[1em] inline-block align-middle"
                                            alt=""
                                        />
                                        {product.price}
                                    </p>
                                    {product.originalPrice && (
                                        <p className="text-xs text-gray-400 line-through flex items-center gap-0.5">
                                            <img
                                                src="/ed.png"
                                                className="w-[0.9em] h-[0.9em] inline-block align-middle opacity-50"
                                                alt=""
                                            />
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
    const [roomTypeProducts, setRoomTypeProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    if (!product?.roomType) return null;

    // fetch product with same roomType excluding ones of same category
    // useEffect(() => {
    //     if (product.roomType) {
    //         const firstRoomType = product.roomType?.split(",")[0].trim();
    //         getAllProductsByRoomTypeService(kebab(firstRoomType))
    //             .then((res: IProductsByRoomTypeDTOResponse) => {
    //                 console.log("res.data :", res.data);
    //                 setRoomTypeProducts(res.data || []);
    //             })
    //             .catch((err) => console.error(err))
    //             .finally(() => setLoading(false));
    //     }
    // }, [product]);

    useEffect(() => {
        if (product.roomType && product.subcategory) {
            const firstRoomType = product.roomType?.split(",")[0].trim();
            getRelatedProductsService({
                roomType: kebab(firstRoomType),
                subcategory: product.subcategory,
            })
                .then((res: IRelatedProductsDTOResponse) => {
                    console.log("res data :", res.data);
                    setRoomTypeProducts(res.data || []);
                })
                .catch((err) => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [product]);

    if (loading || !roomTypeProducts.length) return null;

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

                <MarqueeTrack products={roomTypeProducts} />
            </div>
        </section>
    );
}
