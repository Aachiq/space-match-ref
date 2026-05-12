import { ProductDimensions, Color } from ".";

export interface IProductItemDetails {
    id: string,
    slug: string;
    vendor_id: string,
    name: string,
    description: string,
    price: number,
    stock_quantity: number,
    category: string,
    image_url: string | null,
    is_active: boolean,
    created_at: string,
    updated_at: string,
    brand: string,
    sku: string,
    subcategory: string,
    sub_subcategory: string,
    style: string,
    tag: string | null,
    room_type: string,
    country_of_origin: string,
    dimensions_l: number,
    dimensions_w: number,
    dimensions_h: number,
    weight: number,
    materials: string,
    finish: string,
    color: string,
    assembly_required: boolean,
    warranty: string | null,
    care_instructions: string,
    wholesale_price: number,
    retail_price: number,
    commission_percent: number,
    vat_percent: number,
    vat_inclusive_price: number,
    shipping_cost: number | null,
    return_penalty: number | null,
    low_stock_alert_level: number,
    new_in: boolean,
    front_image_url: string | null,
    side_image_url: string | null,
    detail_image_url: string | null,
    lifestyle_image_url: string | null,
    user_id: string,
    status: string,
    additional_images: string | null,
    primary_image: string | null,
    review_comment: string,
    upload_batch_id: string,
    colors: string[],
    angle_2_image: string | null,
    angle_3_image: string | null,
    lifestyle_image: string | null,
    front_png: string,
    back_png: string;
    side_png: string,
    detail_png: string,
    lifestyle_png: string,
    discount: number,
    has_pending_version: boolean,
    last_approved_at: string | null,
    vendor_retail_price: number,
    customer_facing_price: null,
    vendor_payout: null,
    formatted_price: string,
    formatted_retail_price: string,
    is_fabric: boolean
}

export interface TransformedProduct {
  id: string;
  slug: string;
  name: string;
  description: string;

  price: number | string;
  originalPrice?: number | string;
  retail_price: number;
  vat_percent: number;
  discount: number;

  designer: string;
  brand: string;

  category: string;
  subcategory?: string;

  images: string[];
  front_png?: string;

  // new arrivals additional types maked as optionnal (to be enhanced)
  additional_images?: string[]; 
  colors: Color[];
  currency?: string;
  stock?: number;
  featured?: boolean;
  side_png?: string;
  detail_png?: string;
  lifestyle_png?: string;

  materials?: string;
  dimensions?: ProductDimensions;
  weight?: number;

  rating: number;
  reviews: number;

  inStock: boolean;
  stockQuantity?: number | undefined;

  features?: string[];

  warranty?: string;
  careInstructions?: string;
  assemblyRequired?: boolean;

  style?: string;
  roomType?: string;
  sku?: string;
  countryOfOrigin?: string;
  finish?: string;

  shippingCost?: number;

  isNew?: boolean;
  tags?: string[];
  is_fabric?: boolean;
};

export interface IBestSellerProduct {
    id: string,
    vendor_id: string,
    name: string,
    description: string,
    price: string,
    stock_quantity: number,
    category: string,
    image_url: string | null,
    is_active: boolean,
    created_at: string,
    updated_at: string,
    brand: string,
    sku: string,
    subcategory: string,
    sub_subcategory: string,
    style: string,
    tag: string | null,
    room_type: string,
    country_of_origin: string,
    dimensions_l: number,
    dimensions_w: number,
    dimensions_h: number,
    weight: number,
    materials: string,
    finish: string,
    color: string,
    assembly_required: boolean,
    warranty: string | null,
    care_instructions: string,
    wholesale_price: number,
    retail_price: string,
    commission_percent: number,
    vat_percent: number,
    vat_inclusive_price: number,
    shipping_cost: number | null,
    return_penalty: number | null,
    low_stock_alert_level: number,
    new_in: boolean,
    front_image_url: string | null,
    side_image_url: string | null,
    detail_image_url: string | null,
    lifestyle_image_url: string | null,
    user_id: string,
    status: string,
    additional_images: string[] | null,
    primary_image: string | null,
    review_comment: string,
    upload_batch_id: string,
    colors: any[],
    angle_2_image: string | null,
    angle_3_image: string | null,
    lifestyle_image: string | null,
    front_png: string,
    side_png: string,
    detail_png: string;
    lifestyle_png: string;
    discount: number,
    has_pending_version: boolean,
    last_approved_at: string | null,
    vendor_retail_price: number,
    customer_facing_price: number | null,
    vendor_payout: string | null,
    price_numeric: number | null,
    retail_price_numeric: number | null
}

export interface FurnitureProductItem {
    id: string;
    slug: string;
    vendor_id: string | null;
    name: string;
    description: string;
    price: number;
    stock_quantity: number;
    category: string;
    image_url: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    brand: string;
    sku: string;
    subcategory: string;
    sub_subcategory: string;
    style: string;
    tag: string | null;
    room_type: string;
    country_of_origin: string;
    dimensions_l: number;
    dimensions_w: number;
    dimensions_h: number;
    weight: number;
    materials: string;
    finish: string;
    color: string;
    assembly_required: boolean;
    warranty: string;
    care_instructions: string;
    wholesale_price: number;
    retail_price: number;
    commission_percent: number;
    vat_percent: number;
    vat_inclusive_price: number;
    shipping_cost: number | null;
    return_penalty: number | null;
    low_stock_alert_level: number;
    new_in: boolean;
    front_image_url: string | null;
    side_image_url: string | null;
    detail_image_url: string | null;
    lifestyle_image_url: string | null;
    user_id: string;
    status: string;
    additional_images: string[] | null;
    primary_image: string | null;
    review_comment: string;
    upload_batch_id: string | null;
    colors: string[];
    angle_2_image: string | null;
    angle_3_image: string | null;
    lifestyle_image: string | null;
    front_png: string | null;
    side_png: string | null;
    detail_png: string | null;
    lifestyle_png: string | null;
    discount: number;
    has_pending_version: boolean;
    last_approved_at: string | null;
    vendor_retail_price: number;
    customer_facing_price: number;
    vendor_payout: number;
}

export interface FurnitureProductTransformingApi {
    id: string,
    slug: string;
    vendor_id: string | null,
    name: string,
    description: string,
    price: number,
    stock_quantity: number,
    category: string,
    image_url: string | null,
    is_active: boolean,
    created_at: string,
    updated_at: string,
    brand:string,
    sku: string,
    subcategory: string,
    sub_subcategory: string,
    style: string,
    tag: string | null,
    room_type: string,
    country_of_origin: string,
    dimensions_l: number,
    dimensions_w: number,
    dimensions_h: number,
    weight: number,
    materials: string,
    finish: string,
    color: string,
    assembly_required: boolean,
    warranty: string,
    care_instructions: string,
    wholesale_price: number,
    retail_price: number,
    commission_percent: number,
    vat_percent: number | null,
    vat_inclusive_price: number,
    shipping_cost: number | null,
    return_penalty: number | null,
    low_stock_alert_level: number | null,
    new_in: boolean,
    front_image_url: string | null,
    side_image_url: string | null,
    detail_image_url: string | null,
    lifestyle_image_url: string | null,
    user_id: string,
    status: string,
    additional_images: string[] | null,
    primary_image: string | null,
    review_comment: string | null,
    upload_batch_id: string | null,
    colors: string[],
    angle_2_image: string | null,
    angle_3_image: string | null,
    lifestyle_image: string | null,
    front_png: string | null,
    side_png: string | null,
    detail_png: string | null,
    lifestyle_png: string | null,
    discount: number | null,
    has_pending_version: boolean,
    last_approved_at: string | null,
    vendor_retail_price: number,
    customer_facing_price: number | null,
    vendor_payout: number | null,
    available_colors?: string,
    rating?: number,
    review_count?: number,
    reviews?: number,
    featured?: boolean,
    bestseller_rank?: number,
    total_orders?: number,
    total_quantity_sold?: number,
}

export interface FurnitureTransformedOutputProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  front_png: string | null;
  additional_images: string[] | null;
  designer: string;
  price: number | string;
  originalPrice?: number;
  currency: string;
  images: (string | null)[];
  colors: {
    name: string;
    hex: string;
  }[];
  category: string;
  subcategory: string;
  rating: number;
  reviews: number;
  stock: number;
  description: string;
  inStock: boolean;
  featured: boolean;
  isNew: boolean;
  stockQuantity: number;
  materials: string;
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
  weight: number;
  features: string[];
  warranty: string;
  careInstructions: string;
  assemblyRequired: boolean;
  style: string;
  roomType: string;
  sku: string;
  countryOfOrigin: string;
  finish: string;
  shippingCost: number;
  tags: string[];
}

