import FramerMotion from "../common/FramerMotion";
import { ArrowRight, Eye } from "lucide-react";
import Link from "next/link";
import { VirtualStoreData } from "@/services/virtualStore.service";
import Image from "next/image";

interface IVirtualStoresListProps {
    stores: VirtualStoreData[];
}
export default function VirtualStoresList({ stores }: IVirtualStoresListProps) {
    if (!stores || stores.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading...
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stores.map((store, index) => (
                <FramerMotion
                    key={store.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col"
                >
                    <div className="relative aspect-[4/3] overflow-hidden bg-white-100 flex items-center justify-center p-8">
                        <Image
                            width={330}
                            height={230}
                            src={store.image}
                            alt={store.name}
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 330px"
                            priority={index === 0}
                            loading={index === 0 ? "eager" : "lazy"}
                            className="w-full h-full object-contain transition-transform duration-300 hover:scale-105"
                        />
                        <div className="absolute top-4 left-4 bg-stone-600/90 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center">
                            <Eye className="w-3 h-3 mr-1" />
                            Virtual Tour
                        </div>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                        <h3 className="font-bold text-xl mb-2 text-gray-900">
                            {store.name}
                        </h3>
                        <p className="text-gray-600 mb-4 flex-1">
                            {store.description}
                        </p>
                        <Link
                            href={`/virtual-stores/${store.id}`}
                            className="mt-auto w-full bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center shadow-md hover:shadow-lg transform hover:scale-[1.02]"
                        >
                            <span>Explore Store</span>
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Link>
                    </div>
                </FramerMotion>
            ))}
        </div>
    );
}
