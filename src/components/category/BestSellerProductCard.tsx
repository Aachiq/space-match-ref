import { Product } from '@/types';
import ProductCard from '../product/ProductCard';

export default function BestSellerProductCard({ product, index }: { product: Product; index: number }) {
  return (
    <div className="relative">
      <ProductCard
        product={product}
        showAddToCart={true}
        showWishlist={true}
      />
    </div>
  );
}
