import { ProductSkeleton } from "./ProductSkeleton";

interface CategoryPageSkeletonProps {
  showTitle?: boolean;
}

export default function CategoryPageSkeleton({ showTitle = true }: CategoryPageSkeletonProps) {
  return (
    <div className="py-12 bg-primary-50">
      <div className="container-custom">
        {/* Title area — hidden for pages whose header lives outside the Suspense boundary */}
        {showTitle && (
          <div className="text-center mb-12">
            <div className="h-10 md:h-12 bg-gray-200 rounded-lg w-56 mx-auto mb-4 animate-pulse" />
            <div className="h-4 bg-gray-200 rounded w-96 max-w-full mx-auto animate-pulse" />
          </div>
        )}

        {/* Filter bar */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm mb-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 sm:gap-4">
            {/* Search — col-span-4 */}
            <div className="sm:col-span-2 md:col-span-4">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            </div>
            {/* Room Type — col-span-2 */}
            <div className="md:col-span-2">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            </div>
            {/* Price — col-span-3 */}
            <div className="md:col-span-3">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            </div>
            {/* More Filters — col-span-1 */}
            <div className="md:col-span-1">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            </div>
            {/* Sort — col-span-1 */}
            <div className="md:col-span-1">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            </div>
            {/* Clear — col-span-1 */}
            <div className="md:col-span-1">
              <div className="h-10 bg-gray-100 rounded-lg animate-pulse" />
            </div>
          </div>
        </div>

        {/* Product grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 12 }, (_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
