import { Product } from "@/types";
import {
    FurnitureProductItem,
    IBestSellerProduct,
    IProductItemDetails,
} from "@/types/product.types";
import { API_BACKEND } from "@/utils/constants";
import { queryParamsObjectToUrlString } from "@/utils/helpers";

export interface IBestSellerProductDTO {
    result: string;
    data: IBestSellerProduct[];
}

export const getBestSellersProductsService =
    async (): Promise<IBestSellerProductDTO> => {
        try {
            const response = await fetch(
                `${API_BACKEND}/api/products/bestsellers`,
                {
                    cache: "force-cache",
                },
            );
            if (!response.ok) {
                throw new Error("Not Available Best Seller Products !");
            }

            return await response.json();
        } catch (error) {
            throw new Error("Failed to fetch Best Seller Products ");
        }
    };

interface IProductDetailsResponseDTO {
    result: string;
    product: IProductItemDetails;
}

export const getProductByIdService = async (
    id: string,
): Promise<IProductDetailsResponseDTO | null> => {
    try {
        const response = await fetch(`${API_BACKEND}/api/product?id=${id}`, {
            next: {
                revalidate: 60, // revalidate every 60 seconds
            },
        });
        if (response.status === 404) {
            return null;
        }

        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("ID fetch error:", error);
        return null;
    }
};

interface IProductDetailsBySlugResponseDTO {
    result: string;
    product: IProductItemDetails;
}

export const getProductBySlugService = async (
    slug: string,
): Promise<IProductDetailsBySlugResponseDTO | null> => {
    try {
        const response = await fetch(`${API_BACKEND}/api/product?slug=${slug}`, {
            next: {
                revalidate: 60, // revalidate every 60 seconds
            },
        });
        console.log('### response :', response)

        if (response.status === 404) {
            return null;
        }

        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Slug fetch error:", error);
        return null; 
    }
};

export interface IProductsResponseDTO {
    result: string;
    data: FurnitureProductItem[];
    meta: {
        total: number;
        totalCount: number;
        page: number;
        limit: number;
        totalPages: number;
        hasMore: boolean;
        query_type: string;
        status_filter: string;
        is_active_filter: boolean;
        message: string;
    };
}

export const getAllProductsService = async (limit?: number): Promise<IProductsResponseDTO> => {
        try {
            const url = limit !== undefined
                ? `${API_BACKEND}/api/category/all?limit=${limit}`
                : `${API_BACKEND}/api/category/all`;
            const response = await fetch(url, {
                cache: "force-cache",
            });
            if (!response.ok) {
                throw new Error(`Response status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            throw new Error("Failed to fetch products ");
        }
    };

export type RoomType =
    | "all"
    | "living-room"
    | "bedroom"
    | "dining-room"
    | "office"
    | "kitchen"
    | "entryway"
    | "outdoor"
    | "toilet";
export interface AppliedFilters {
    category: string | null;
    subSubcategory: string | null;
    priceMin: number | null;
    priceMax: number | null;
    colors: string[] | null;
    search: string | null;
}

export interface PaginationMeta {
    total: number;
    totalCount: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
    fetchAll: boolean;

    original_params: {
        roomtype?: string;
    };

    room_type_variations: string[];
    status_filter: string;
    query_type: string;

    applied_filters: AppliedFilters;
}

export interface IProductsByRoomTypeDTOResponse {
    result: "success" | "error";
    data: Product[];
    meta: PaginationMeta;
}

export const getLuxuryFavoritesService = async (
    tab: string,
): Promise<IProductsByRoomTypeDTOResponse> => {
    try {
        const response = await fetch(
            `${API_BACKEND}/api/products/luxury-favorites?tab=${tab}`,
            { cache: "no-store" },
        );
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        throw new Error("Failed to fetch luxury favorites");
    }
};

type SearchParamsType = Record<string, string | string[] | undefined> | URLSearchParams
export const getAllProductsByRoomTypeService = async (
    roomType: RoomType | string,
    searchParams?: SearchParamsType
): Promise<IProductsByRoomTypeDTOResponse> => {
    let baseUrl = "";
    try {
        if (roomType === "all") {
            baseUrl = `${API_BACKEND}/api/category/all`;
        } else {
            baseUrl = `${API_BACKEND}/api/category/${roomType}`;
        }

        // Ensure sort=featured is sent by default so the backend already biases toward quality
        let enrichedParams: Record<string, string | string[] | undefined> = {};
        if (searchParams instanceof URLSearchParams) {
            searchParams.forEach((v, k) => { enrichedParams[k] = v; });
        } else if (searchParams) {
            enrichedParams = { ...searchParams };
        }
        if (!enrichedParams["sort"]) {
            enrichedParams["sort"] = "featured";
        }

        const queryString = queryParamsObjectToUrlString(enrichedParams);

        // With query params this becomes user-driven filtering/pagination → don't cache.
        const cacheMode = queryString && queryString !== "?" ? "no-store" : "force-cache";

        // fetch API using searchParams
        const response = await fetch(`${baseUrl}${queryString}`, {
            cache: cacheMode,
        });
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        throw new Error("Failed to fetch products by RoomType ");
    }
};

export const getProductsBySubCategoryService = async (
    roomType: RoomType | string,
    subCategory: string,
    searchParams?: SearchParamsType
): Promise<IProductsByRoomTypeDTOResponse> => {
    try {
        const baseUrl = `${API_BACKEND}/api/category/${roomType}/${subCategory}`;

        let enrichedParams: Record<string, string | string[] | undefined> = {};
        if (searchParams instanceof URLSearchParams) {
            searchParams.forEach((v, k) => { enrichedParams[k] = v; });
        } else if (searchParams) {
            enrichedParams = { ...searchParams };
        }
        if (!enrichedParams["sort"]) {
            enrichedParams["sort"] = "featured";
        }

        const queryString = queryParamsObjectToUrlString(enrichedParams);
        const cacheMode = queryString && queryString !== "?" ? "no-store" : "force-cache";

        const response = await fetch(`${baseUrl}${queryString}`, {
            cache: cacheMode,
        });

        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        throw new Error("Failed to fetch products by subcategory");
    }
};

export const getProductsBySubSubCategory = async (
    roomType: RoomType,
    subCategory: string,
    subSubCategory: string,
    searchParams?: SearchParamsType
): Promise<IProductsByRoomTypeDTOResponse> => {
    try {
        const baseUrl = `${API_BACKEND}/api/category/${roomType}/${subCategory}/${subSubCategory}`;

        let enrichedParams: Record<string, string | string[] | undefined> = {};
        if (searchParams instanceof URLSearchParams) {
            searchParams.forEach((v, k) => { enrichedParams[k] = v; });
        } else if (searchParams) {
            enrichedParams = { ...searchParams };
        }
        if (!enrichedParams["sort"]) {
            enrichedParams["sort"] = "featured";
        }

        const queryString = queryParamsObjectToUrlString(enrichedParams);
        const cacheMode = queryString && queryString !== "?" ? "no-store" : "force-cache";

        const response = await fetch(`${baseUrl}${queryString}`, {
            cache: cacheMode,
        });

        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        throw new Error("Failed to fetch products by sub-subcategory");
    }
};

// Product Details Page Services
interface IRelatedProductsDTORequest {
    roomType: string;
    subcategory?: string;
    style?: string;
    colors?: string[];
    price?: number | string;
    productId?: string;
}

export interface IRelatedProductsDTOResponse {
    result: "success" | "error";
    count: number;
    meta: {
        room: string;
        excluded: {
            subcategory?: string;
        };
    };
    data: Product[];
}

export const getRelatedProductsService = async (
    payload: IRelatedProductsDTORequest,
): Promise<IRelatedProductsDTOResponse> => {
    // 1. Validate payload before fetching
    if (!payload.roomType) {
        throw new Error("roomType is required for related products");
    }

    try {
        const response = await fetch(`${API_BACKEND}/api/products/related`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            // next: { revalidate: 60 }, // Optional: revalidate every minute
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            // Log more detail for debugging
            const errorText = await response.text();
            throw new Error(`Server Error (${response.status}): ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        // Log the error for the developer, but re-throw for the UI to handle
        console.error("Related products fetch error:", error);
        throw error;
    }
};

interface ISimilarProductsDTORequest {
    productId: string;
    subcategory?: string;
    style?: string;
    colors?: string[];
    price?: number | string;
    materials?: string;
    roomType?: string;
}

export interface ISimilarProductsDTOResponse {
    result: "success" | "error";
    count: number;
    meta: unknown;
    data: Product[];
}

export const getSimilarProductsService = async (
    payload: ISimilarProductsDTORequest,
): Promise<ISimilarProductsDTOResponse> => {
    try {
        const response = await fetch(`${API_BACKEND}/api/products/similar`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Server Error (${response.status}): ${errorText}`);
        }

        return await response.json();
    } catch (error) {
        console.error("Similar products fetch error:", error);
        throw error;
    }
};

// ─── New Arrivals Page (/category/new) ────────────────────────────────────────

export const getNewArrivalsPageService = async (
    searchParams?: SearchParamsType
): Promise<IProductsByRoomTypeDTOResponse> => {
    const baseUrl = `${API_BACKEND}/api/category/new`;
    try {
        const queryString = queryParamsObjectToUrlString(searchParams);
        const cacheMode = queryString && queryString !== "?" ? "no-store" : "force-cache";
        const response = await fetch(`${baseUrl}${queryString}`, { cache: cacheMode });
        if (!response.ok) throw new Error(`Response status: ${response.status}`);
        return await response.json();
    } catch (error) {
        throw new Error("Failed to fetch new arrivals page data");
    }
};

// ─── Bestsellers Page (/category/bestsellers) ─────────────────────────────────

export interface BestsellersPageMeta {
    total: number;
    limit: number;
    statistics?: {
        total_bestsellers: number;
        total_fills: number;
    };
    applied_filters?: AppliedFilters;
}

export interface BestsellersPageResponse {
    result: "success" | "error";
    data: Product[];
    meta: BestsellersPageMeta;
}

export const getBestsellersPageService = async (
    searchParams?: SearchParamsType
): Promise<BestsellersPageResponse> => {
    const baseUrl = `${API_BACKEND}/api/category/bestsellers`;
    try {
        const queryString = queryParamsObjectToUrlString(searchParams);
        const response = await fetch(`${baseUrl}${queryString}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`Response status: ${response.status}`);
        return await response.json();
    } catch (error) {
        throw new Error("Failed to fetch bestsellers page data");
    }
};

interface IDeleteProductReview {
    token: string | null;
    reviewId: string;
}

export const DeleteProductReviewService = async (payload: IDeleteProductReview) => {
    const {token, reviewId} = payload;
          console.log("payload:, ", payload)

      const res = await fetch(`${API_BACKEND}/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    if(!res.ok){
        throw new Error("Failed to delete review");
    }
    return res.json()
}