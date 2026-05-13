export const dynamic = 'force-dynamic';
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getVirtualStoresByIdService, getVirtualStoresService } from "@/services/virtualStore.service";
import FramerMotion from "@/components/common/FramerMotion";
import { generatePageMetadata } from "@/utils/seo";
import VirtualStoreTracker from "@/components/virtual-stores/VirtualStoreTracker";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";

interface IVirtualStoreItemParams {
  params: Promise<{ id: string }>
}

export async function generateMetadata({params}: IVirtualStoreItemParams) {

  const { id } = await params;

  // call virtualPostByID service
  const store = await getVirtualStoresByIdService(id);
  if (store) {
    const title = `Spacematch | ${store?.name}`;
    const description = `Explore the ${store.name} virtual store, featuring a curated selection of furniture and decor in an immersive 3D environment.`;
    const imageUrl = store.image || "/spacematch.png";
    const url = `/virtual-stores/${id}`;

    return generatePageMetadata(
      title,
      description,
      url,
      undefined,
      imageUrl
    );
  }
}

export async function generateStaticParams() {
  const stores = await getVirtualStoresService();

  return [
    ...stores.map(store => ({
      id: store.id,
    })),
  ]
}

export default async function page({ params }: IVirtualStoreItemParams) {
  const paramsUrl = await params;

  const store = await getVirtualStoresByIdService(paramsUrl?.id)

  // if (loading) {
  //   return <div className="container-custom py-20 text-center">Loading...</div>;
  // }

  if (!store) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="font-serif text-3xl mb-4">Store Not Found</h2>
        <p className="mb-8">The virtual store you're looking for doesn't exist.</p>
        <Link href="/virtual-stores" className="btn-primary">
          Browse All Stores
        </Link>
      </div>
    );
  }

  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <div className="bg-primary-50">
        <VirtualStoreTracker storeName={store.name} />
        <div className="bg-white border-b border-gray-200">
          <div className="container-custom py-6">
            <Link
              href="/virtual-stores"
              className="inline-flex items-center text-gray-600 hover:text-stone-600 transition-colors"
            >
              <ArrowLeft size={18} className="mr-2" />
              Back to All Stores
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 z-10" />
          <div
            className="h-[300px] bg-cover bg-center"
            style={{ backgroundImage: `url('${store.banner_image}')`, }}
          ></div>
          <div className="container-custom relative z-20 -mt-24">
            <FramerMotion
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-white rounded-lg shadow-md p-8"
            >
              <h1 className="font-serif text-3xl md:text-4xl mb-2">{store.name}</h1>
              <p className="text-gray-600 mb-4">{store.description}</p>
            </FramerMotion>
          </div>
        </div>

        <div className="container-custom py-12">
          <FramerMotion
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="bg-white rounded-lg overflow-hidden shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <h2 className="font-serif text-2xl mb-2">Virtual Showroom Experience</h2>
              <p className="text-gray-600">
                Navigate through our virtual environment using your mouse or touch.
              </p>
            </div>
            <div className="aspect-[16/9] bg-gray-900 relative">
              <iframe
                src={store.iframe_url}
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                className="w-full h-full"
                title={`${store.name} - Virtual Store`}
              />
            </div>
          </FramerMotion>
        </div>
      </div>
    </>
  )
}
