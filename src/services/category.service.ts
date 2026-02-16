import { API_BACKEND } from "@/utils/constants";

interface BestSellerCategoriesDTOResponse {
    result: string;
    data: any[];
    meta: {
        total: number,
        query_type: string,
        query_method: string,
        message: string
    }
};

export const getBestSellersCategoriesService = async (): Promise<Pick<BestSellerCategoriesDTOResponse, 'data'>> => {
    try {
        const response = await fetch(`${API_BACKEND}/api/category/bestsellers`, {
            cache: 'force-cache',
        });
        if (!response.ok) {
            throw new Error('Not Available Best Seller Categories !');
        }

        return await response.json();
    } catch (error) {
        console.log('error api best seller products :', error)
        throw new Error('Failed to fetch Best Seller Products ');
    }
}